use ssh2::Session;
use std::env;
use std::io::{Read, Write};
use std::net::TcpStream;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Instant;

use reqwest::Client;
use serde::Serialize;
use serde_json::json;
use tauri::{command, AppHandle, Emitter};
use uuid::Uuid;

const UPLOAD_PROGRESS_EVENT: &str = "upload-progress";

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct UploadProgress {
    phase: String,
    transferred_bytes: u64,
    total_bytes: u64,
    percent: f64,
    speed_megabytes_per_second: f64,
}

struct UploadConfig {
    sftp_host: String,
    sftp_port: u16,
    sftp_username: String,
    remote_inbox_dir: String,
    poster_file_name: String,
    background_file_name: String,
    upload_api_url: String,
}

impl UploadConfig {
    fn from_env() -> Result<Self, String> {
        load_env_files();

        Ok(Self {
            sftp_host: required_env("BUDGETFLIX_SFTP_HOST")?,
            sftp_port: required_env("BUDGETFLIX_SFTP_PORT")?
                .parse()
                .map_err(|_| "BUDGETFLIX_SFTP_PORT must be a valid port number".to_string())?,
            sftp_username: required_env("BUDGETFLIX_SFTP_USERNAME")?,
            remote_inbox_dir: required_env("BUDGETFLIX_REMOTE_INBOX_DIR")?,
            poster_file_name: required_env("BUDGETFLIX_POSTER_FILE_NAME")?,
            background_file_name: optional_env("BUDGETFLIX_BACKGROUND_FILE_NAME")
                .unwrap_or_else(|| "background.jpg".to_string()),
            upload_api_url: required_env("BUDGETFLIX_UPLOAD_API_URL")?,
        })
    }

    fn sftp_address(&self) -> String {
        format!("{}:{}", self.sftp_host, self.sftp_port)
    }

    fn job_dir(&self, folder_name: &str) -> String {
        let base = self.remote_inbox_dir.trim_end_matches('/');
        format!("{}/{}", base, folder_name)
    }
}

fn load_env_files() {
    let _ = dotenvy::dotenv();

    if let Ok(current_dir) = env::current_dir() {
        for candidate in env_file_candidates(current_dir) {
            let _ = dotenvy::from_path(candidate);
        }
    }
}

fn env_file_candidates(current_dir: PathBuf) -> Vec<PathBuf> {
    let mut candidates = Vec::new();
    candidates.push(current_dir.join(".env"));

    if let Some(parent) = current_dir.parent() {
        candidates.push(parent.join(".env"));
    }

    candidates
}

fn required_env(key: &str) -> Result<String, String> {
    optional_env(key).ok_or_else(|| format!("Missing required environment variable: {key}"))
}

fn optional_env(key: &str) -> Option<String> {
    env::var(key).ok().filter(|value| !value.trim().is_empty())
}

fn probe_video_duration(file_path: &str) -> Result<f64, String> {
    let mut command = Command::new("ffprobe");
    command.args([
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        file_path,
    ]);

    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }

    let output = command.output().map_err(|error| {
        format!(
            "Failed to run ffprobe. Make sure ffmpeg/ffprobe is installed and available on PATH: {error}"
        )
    })?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        let details = if stderr.is_empty() {
            format!("ffprobe exited with status {}", output.status)
        } else {
            stderr
        };
        return Err(format!(
            "Could not read video duration for '{file_path}': {details}"
        ));
    }

    let raw_duration = String::from_utf8_lossy(&output.stdout).trim().to_string();
    let duration = raw_duration.parse::<f64>().map_err(|_| {
        format!("Could not parse video duration for '{file_path}': '{raw_duration}'")
    })?;

    if !duration.is_finite() || duration <= 0.0 {
        return Err(format!(
            "Invalid video duration for '{file_path}': '{raw_duration}'"
        ));
    }

    Ok(duration)
}

fn emit_progress(
    app: &AppHandle,
    phase: &str,
    transferred_bytes: u64,
    total_bytes: u64,
    started_at: Instant,
) {
    let elapsed = started_at.elapsed().as_secs_f64();
    let percent = if total_bytes == 0 {
        if transferred_bytes == 0 {
            0.0
        } else {
            100.0
        }
    } else {
        ((transferred_bytes as f64 / total_bytes as f64) * 100.0).min(100.0)
    };
    let speed_megabytes_per_second = if elapsed == 0.0 {
        0.0
    } else {
        transferred_bytes as f64 / elapsed / 1_000_000.0
    };

    let _ = app.emit(
        UPLOAD_PROGRESS_EVENT,
        UploadProgress {
            phase: phase.to_string(),
            transferred_bytes,
            total_bytes,
            percent,
            speed_megabytes_per_second,
        },
    );
}

async fn download_asset(
    client: &Client,
    url: Option<&str>,
    name: &'static str,
) -> Result<Option<Vec<u8>>, String> {
    let Some(url) = url else {
        return Ok(None);
    };

    let response = client
        .get(url)
        .send()
        .await
        .map_err(|e| format!("{name} download failed: {e}"))?;

    if !response.status().is_success() {
        return Err(format!("{name} download failed: {}", response.status()));
    }

    response
        .bytes()
        .await
        .map(|bytes| Some(bytes.to_vec()))
        .map_err(|e| format!("{name} read failed: {e}"))
}

fn scp_upload_file(
    app: &AppHandle,
    session: &Session,
    local_path: &Path,
    remote_path: &Path,
    transferred_before: u64,
    total_bytes: u64,
    started_at: Instant,
) -> Result<u64, String> {
    let mut local_file = std::fs::File::open(local_path).map_err(|e| {
        format!(
            "Failed to open local video file '{}': {e}",
            local_path.display()
        )
    })?;
    let file_size = local_file
        .metadata()
        .map_err(|e| format!("Failed to read local file metadata: {e}"))?
        .len();
    let mut remote_file = session
        .scp_send(remote_path, 0o644, file_size, None)
        .map_err(|e| format!("SCP upload failed for '{}': {e}", remote_path.display()))?;

    let mut buffer = vec![0_u8; 1024 * 1024];
    let mut transferred = 0_u64;
    let mut last_progress = Instant::now();

    loop {
        let bytes_read = local_file.read(&mut buffer).map_err(|e| {
            format!(
                "Failed to read local video file '{}': {e}",
                local_path.display()
            )
        })?;

        if bytes_read == 0 {
            break;
        }

        remote_file
            .write_all(&buffer[..bytes_read])
            .map_err(|e| format!("SCP upload failed for '{}': {e}", remote_path.display()))?;

        transferred += bytes_read as u64;
        if last_progress.elapsed().as_millis() >= 100 {
            emit_progress(
                app,
                "uploading",
                transferred_before + transferred,
                total_bytes,
                started_at,
            );
            last_progress = Instant::now();
        }
    }

    remote_file
        .flush()
        .map_err(|e| format!("SCP flush failed for '{}': {e}", remote_path.display()))?;

    emit_progress(
        app,
        "uploading",
        transferred_before + transferred,
        total_bytes,
        started_at,
    );

    Ok(file_size)
}

fn scp_upload_bytes(
    app: &AppHandle,
    session: &Session,
    bytes: &[u8],
    remote_path: &Path,
    name: &str,
    transferred_before: u64,
    total_bytes: u64,
    started_at: Instant,
) -> Result<u64, String> {
    let mut remote_file = session
        .scp_send(remote_path, 0o644, bytes.len() as u64, None)
        .map_err(|e| format!("{name} upload failed: {e}"))?;

    remote_file
        .write_all(bytes)
        .map_err(|e| format!("{name} upload failed: {e}"))?;
    remote_file
        .flush()
        .map_err(|e| format!("{name} flush failed: {e}"))?;

    emit_progress(
        app,
        "uploading-assets",
        transferred_before + bytes.len() as u64,
        total_bytes,
        started_at,
    );

    Ok(bytes.len() as u64)
}

fn upload_files(
    app: AppHandle,
    config: UploadConfig,
    password: String,
    file_path: String,
    file_name: String,
    folder_name: String,
    poster_bytes: Option<Vec<u8>>,
    background_bytes: Option<Vec<u8>>,
) -> Result<u64, String> {
    let video_size = std::fs::metadata(&file_path)
        .map_err(|e| format!("Failed to read local video file metadata: {e}"))?
        .len();
    let total_bytes = video_size
        + poster_bytes.as_ref().map_or(0, |bytes| bytes.len() as u64)
        + background_bytes
            .as_ref()
            .map_or(0, |bytes| bytes.len() as u64);
    let upload_started = Instant::now();
    emit_progress(&app, "connecting", 0, total_bytes, upload_started);

    let connect_start = Instant::now();
    let tcp = TcpStream::connect(config.sftp_address()).map_err(|e| e.to_string())?;
    tcp.set_nodelay(true).map_err(|e| e.to_string())?;

    let mut session = Session::new().map_err(|e| e.to_string())?;
    session.set_tcp_stream(tcp);
    session.handshake().map_err(|e| e.to_string())?;
    session
        .userauth_password(&config.sftp_username, &password)
        .map_err(|e| {
            format!(
                "SFTP authentication failed for user '{}' on '{}'. Check the configured username and entered password. Details: {e}",
                config.sftp_username, config.sftp_host
            )
    })?;

    let remote_dir = config.job_dir(&folder_name);
    let sftp = session.sftp().map_err(|e| e.to_string())?;
    sftp.mkdir(Path::new(&remote_dir), 0o755).map_err(|e| {
        format!(
            "Failed to create remote job directory '{}'. Check BUDGETFLIX_REMOTE_INBOX_DIR and server permissions. Details: {e}",
            remote_dir
        )
    })?;
    drop(sftp);

    let transfer_started = Instant::now();
    emit_progress(&app, "preparing", 0, total_bytes, transfer_started);

    let connect_elapsed = connect_start.elapsed();
    let video_start = Instant::now();
    let remote_video_path = PathBuf::from(format!("{remote_dir}/{file_name}"));
    let mut transferred_bytes = scp_upload_file(
        &app,
        &session,
        Path::new(&file_path),
        &remote_video_path,
        0,
        total_bytes,
        transfer_started,
    )?;
    let video_elapsed = video_start.elapsed();

    let assets_start = Instant::now();
    if let Some(bytes) = poster_bytes.as_deref() {
        let path = PathBuf::from(format!("{remote_dir}/{}", config.poster_file_name));
        transferred_bytes += scp_upload_bytes(
            &app,
            &session,
            bytes,
            &path,
            "Poster",
            transferred_bytes,
            total_bytes,
            transfer_started,
        )?;
    }
    if let Some(bytes) = background_bytes.as_deref() {
        let path = PathBuf::from(format!("{remote_dir}/{}", config.background_file_name));
        transferred_bytes += scp_upload_bytes(
            &app,
            &session,
            bytes,
            &path,
            "Background",
            transferred_bytes,
            total_bytes,
            transfer_started,
        )?;
    }

    emit_progress(
        &app,
        "completed",
        transferred_bytes,
        total_bytes,
        transfer_started,
    );

    println!("========== SSH UPLOAD ==========");
    println!("Connection/auth: {:.2}s", connect_elapsed.as_secs_f64());
    println!(
        "Video: {:.2} MB in {:.2}s",
        total_bytes as f64 / 1_000_000.0,
        video_elapsed.as_secs_f64()
    );
    println!("Assets: {:.2}s", assets_start.elapsed().as_secs_f64());
    println!("================================");

    Ok(total_bytes)
}

#[command]
pub async fn upload_sftp_job(
    app: AppHandle,
    file_path: String,
    title: String,
    video_type: String,
    password: String,
    poster_url: Option<String>,
    background_url: Option<String>,
    metadata_title: Option<String>,
    metadata_release_date: Option<String>,
    metadata_overview: Option<String>,
) -> Result<(), String> {
    let config = UploadConfig::from_env()?;

    // =========================
    // JOB
    // =========================

    let job_id = Uuid::new_v4().to_string();

    let folder_name = format!("job_{}", job_id);

    let file_name = Path::new(&file_path)
        .file_name()
        .ok_or("Invalid file name")?
        .to_string_lossy()
        .to_string();

    let duration_seconds = probe_video_duration(&file_path)?;

    let client = Client::new();
    let assets_start = Instant::now();
    let (poster_result, background_result) = tokio::join!(
        download_asset(&client, poster_url.as_deref(), "Poster"),
        download_asset(&client, background_url.as_deref(), "Background")
    );
    let poster_bytes = poster_result?;
    let background_bytes = background_result?;
    println!(
        "Asset downloads: {:.2}s",
        assets_start.elapsed().as_secs_f64()
    );

    let upload_api_url = config.upload_api_url.clone();
    let api_file_name = file_name.clone();
    let upload_start = Instant::now();
    tauri::async_runtime::spawn_blocking(move || {
        upload_files(
            app,
            config,
            password,
            file_path,
            file_name,
            folder_name,
            poster_bytes,
            background_bytes,
        )
    })
    .await
    .map_err(|e| format!("Upload task failed: {e}"))??;
    println!(
        "Total SSH phase: {:.2}s",
        upload_start.elapsed().as_secs_f64()
    );
    // =========================
    // API REQUEST
    // =========================

    let body = json!({
        "jobID": job_id,
        "title": title,
        "type": video_type.to_uppercase(),
        "duration": duration_seconds,
        "overview": metadata_overview.clone(),
        "metadata": {
            "title": metadata_title,
            "posterPath": poster_url,
            "backgroundPath": background_url,
            "releaseDate": metadata_release_date,
            "overview": metadata_overview
        },
        "videos": {
            "1": api_file_name
        }
    });

    let response = client
        .put(upload_api_url)
        .json(&body)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !response.status().is_success() {
        return Err(format!("API request failed: {}", response.status()));
    }

    Ok(())
}
