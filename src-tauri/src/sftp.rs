use ssh2::Session;
use std::env;
use std::net::TcpStream;
use std::path::{Path, PathBuf};
use std::io::{Read, Write};
use std::time::Instant;

use reqwest::Client;
use serde_json::json;
use tauri::command;
use uuid::Uuid;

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

#[command]
pub async fn upload_sftp_job(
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

    // =========================
    // SSH CONNECT
    // =========================

    let tcp = TcpStream::connect(config.sftp_address()).map_err(|e| e.to_string())?;

    let mut sess = Session::new().map_err(|e| e.to_string())?;

    sess.set_tcp_stream(tcp);

    sess.handshake().map_err(|e| e.to_string())?;

    sess.userauth_password(&config.sftp_username, &password)
        .map_err(|e| {
            format!(
                "SFTP authentication failed for user '{}' on '{}'. Check the configured username and entered password. Details: {e}",
                config.sftp_username, config.sftp_host
            )
        })?;

    // =========================
    // SFTP
    // =========================

    let sftp = sess.sftp().map_err(|e| e.to_string())?;

    let remote_dir = config.job_dir(&folder_name);

    sftp.mkdir(Path::new(&remote_dir), 0o755)
        .map_err(|e| {
            format!(
                "Failed to create remote job directory '{}'. Check BUDGETFLIX_REMOTE_INBOX_DIR and server permissions. Details: {e}",
                remote_dir
            )
        })?;

    // =========================
// VIDEO UPLOAD
// =========================

let remote_video_path = format!("{}/{}", remote_dir, file_name);

let mut local_file = std::fs::File::open(&file_path)
    .map_err(|e| format!("Failed to open local video file '{}': {e}", file_path))?;

let mut remote_file = sftp
    .create(Path::new(&remote_video_path))
    .map_err(|e| format!("Failed to create remote video file '{}': {e}", remote_video_path))?;

let upload_start = Instant::now();

// 16 MB buffer
let mut buffer = vec![0u8; 16 * 1024 * 1024];

let mut total_bytes: u64 = 0;

loop {
    let bytes_read = local_file
        .read(&mut buffer)
        .map_err(|e| format!("Failed to read local file: {e}"))?;

    if bytes_read == 0 {
        break;
    }

    remote_file
        .write_all(&buffer[..bytes_read])
        .map_err(|e| format!("Failed to write remote file: {e}"))?;

    total_bytes += bytes_read as u64;
}

remote_file.flush()
    .map_err(|e| format!("Failed to flush remote file: {e}"))?;

let elapsed = upload_start.elapsed().as_secs_f64();

let speed_mbps = (total_bytes as f64 * 8.0) / elapsed / 1_000_000.0;

println!("========== SFTP UPLOAD ==========");
println!("Uploaded: {:.2} MB", total_bytes as f64 / 1_000_000.0);
println!("Duration: {:.2} seconds", elapsed);
println!("Speed: {:.2} Mbps", speed_mbps);
println!("=================================");

    // =========================
    // POSTER UPLOAD/UPLOAD
    // =========================

    if let Some(poster_url) = &poster_url {
        let client = Client::new();

        let poster_bytes = client
            .get(poster_url)
            .send()
            .await
            .map_err(|e| format!("Poster download failed: {e}"))?
            .bytes()
            .await
            .map_err(|e| format!("Poster read failed: {e}"))?;

        let remote_poster_path = format!(
            "{}/{}",
            remote_dir, config.poster_file_name
        );

        let mut remote_file = sftp
            .create(Path::new(&remote_poster_path))
            .map_err(|e| format!("Poster upload failed: {e}"))?;

        remote_file
            .write_all(&poster_bytes)
            .map_err(|e| format!("Poster upload failed: {e}"))?;
    }
    // =========================
    // BACKGROUND UPLOAD
    // =========================

    if let Some(background_url) = &background_url {
        let client = Client::new();

        let background_bytes = client
            .get(background_url)
            .send()
            .await
            .map_err(|e| format!("Background download failed: {e}"))?
            .bytes()
            .await
            .map_err(|e| format!("Background read failed: {e}"))?;

        let remote_background_path = format!(
            "{}/{}",
            remote_dir, config.background_file_name
        );

        let mut remote_file = sftp
            .create(Path::new(&remote_background_path))
            .map_err(|e| format!("Background upload failed: {e}"))?;

        remote_file
            .write_all(&background_bytes)
            .map_err(|e| format!("Background upload failed: {e}"))?;
    }
    // =========================
    // API REQUEST
    // =========================

    let body = json!({
        "jobID": job_id,
        "title": title,
        "type": video_type.to_uppercase(),
        "metadata": {
            "title": metadata_title,
            "posterPath": poster_url,
            "backgroundPath": background_url,
            "releaseDate": metadata_release_date,
            "overview": metadata_overview
        },
        "videos": {
            "1": file_name
        }
    });

    let client = Client::new();

    let response = client
        .put(config.upload_api_url)
        .json(&body)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !response.status().is_success() {
        return Err(format!("API request failed: {}", response.status()));
    }

    Ok(())
}
