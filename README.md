<div align="center">

# Media Uploader

Desktop-first media upload tool for the BudgetFlix media workflow.

Built with a fast React interface, a native Tauri shell, and backend-side upload handling for SFTP-based media ingestion.

<br />

![Version](https://img.shields.io/badge/version-0.1.0-blue?style=for-the-badge)
![Status](https://img.shields.io/badge/status-early_development-f59e0b?style=for-the-badge)

<br />

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tauri](https://img.shields.io/badge/Tauri-24C8DB?style=for-the-badge&logo=tauri&logoColor=white)
![Rust](https://img.shields.io/badge/Rust-000000?style=for-the-badge&logo=rust&logoColor=white)
![Go](https://img.shields.io/badge/Go-00ADD8?style=for-the-badge&logo=go&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![DaisyUI](https://img.shields.io/badge/DaisyUI-5A0EF8?style=for-the-badge&logo=daisyui&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

</div>

---

## Overview

**Media Uploader** is a native desktop application designed to move media files into the BudgetFlix upload pipeline and monitor their processing jobs.

The current version combines a direct upload flow with a Jobs console: choose or drag in a local video path, search and attach metadata, authenticate with the deployment password, upload the file through SFTP, and register the upload job through the backend API. The Jobs view follows processing progress in real time and enables HLS playback once the backend reports a job as streamable.

The project is still in early development, but it is structured as the foundation for a larger media operations tool with dashboards, queues, automation, monitoring, and processing features.

---

## What It Does Today

- Runs as a native desktop app through **Tauri 2**
- Provides a redesigned React console with light and dark themes and persistent theme preference
- Accepts local media file paths through manual input or drag-and-drop
- Searches and attaches media metadata, including poster and background previews
- Toggles SFTP password visibility during entry
- Uploads videos and media assets to a remote SFTP inbox with local upload progress events (phase, percentage, transferred/total MB, speed)
- Detects video duration with `ffprobe` and sends it with the upload request
- Creates unique upload job IDs
- Sends upload metadata and duration to the BudgetFlix API
- Lists processing jobs in the Jobs view with independent per-job WebSocket progress tracking
- Shows completed segment count, percentage, streamable state, and connection/reconnect status
- Retries failed jobs and handles missing-job WebSocket errors
- Enables HLS playback for streamable jobs through `/api/stream/{movieId}` using `hls.js` with native HLS fallback
- Uses a Rust command layer for desktop/backend integration
- Includes Tailwind CSS and DaisyUI for UI styling

---

## Tech Stack

| Layer | Tools |
| --- | --- |
| Desktop shell | Tauri |
| Frontend | React, TypeScript, Vite, React Router, lucide-react |
| Styling | Tailwind CSS, DaisyUI |
| Realtime updates | WebSocket, Tauri events |
| Playback | hls.js, native HLS fallback |
| Native/backend layer | Rust, ffprobe |
| Upload transport | SFTP / SSH |
| API communication | Reqwest |
| Runtime configuration | Environment variables |
| Processing pipeline | External backend worker (FFmpeg/HLS) |

---

## Project Structure

```txt
media-uploader/
+-- src/
|   +-- App.tsx
|   +-- main.tsx
|   +-- index.css
|   +-- pages/
|   |   +-- MovieForm.tsx
|   |   +-- Jobs.tsx
|   +-- layout/
|   |   +-- layout.tsx
|   +-- components/
|   |   +-- jobs/
|   |   |   +-- JobRow.tsx
|   |   |   +-- HlsPlayerModal.tsx
|   |   +-- ui/
|   |   +-- upload/
|   |   +-- MetadataSearch.tsx
|   |   +-- SideBar.tsx
|   |   +-- ThemeProvider.tsx
|   |   +-- ThemeToggle.tsx
|   |   +-- Toast.tsx
|   |   +-- UploadStatus.tsx
|   +-- context/
|   |   +-- UploadContext.tsx
|   +-- dto/
|   |   +-- JobDto.ts
|   |   +-- MetadataResult.ts
|   +-- hooks/
|   |   +-- useJobProgress.ts
|   +-- utils/
|   |   +-- api.ts
|   |   +-- format.ts
+-- src-tauri/
|   +-- src/
|   |   +-- lib.rs
|   |   +-- main.rs
|   |   +-- sftp.rs
|   +-- Cargo.toml
|   +-- tauri.conf.json
+-- public/
|   +-- favicon.svg
+-- Dockerfile.dev
+-- docker-entrypoint.sh
+-- .env.sample
+-- package.json
+-- README.md
```

---

## Getting Started

### Requirements

- Node.js
- npm
- Rust toolchain
- Tauri prerequisites for your operating system
- FFmpeg/`ffprobe` available on `PATH` (used for video duration probing)
- Docker and Docker Compose (optional, for the containerized Tauri development environment)

### Install Dependencies

```bash
npm install
```

### Configure Environment

Copy the sample file and fill in the values for your deployment:

```bash
cp .env.sample .env
```

Required variables:

| Variable | Description |
| --- | --- |
| `BUDGETFLIX_SFTP_HOST` | SFTP host used by the native upload command |
| `BUDGETFLIX_SFTP_PORT` | SFTP port, usually `22` |
| `BUDGETFLIX_SFTP_USERNAME` | SFTP username |
| `BUDGETFLIX_REMOTE_INBOX_DIR` | Remote inbox base directory where job folders are created |
| `BUDGETFLIX_POSTER_FILE_NAME` | Poster filename uploaded into the job folder, expected as `poster.jpg` |
| `BUDGETFLIX_BACKGROUND_FILE_NAME` | Optional background filename uploaded into the job folder, default `background.jpg` |
| `BUDGETFLIX_UPLOAD_API_URL` | Backend upload registration endpoint |
| `VITE_BUDGETFLIX_API_BASE_URL` | Frontend development proxy target for `/api` and `/stream` requests |

The real `.env` file is intentionally ignored by git. Commit only `.env.sample`.

### Run Frontend Development Server

```bash
npm run dev
```

### Run Desktop App

```bash
npm run tauri dev
```

Desktop IPC commands and native drag-and-drop require the Tauri shell. The containerized development setup is available through `Dockerfile.dev` and `docker-entrypoint.sh` with the infra Compose dev stack; `ffprobe` is installed there through `ffmpeg`.

### Build Frontend

```bash
npm run build
```

### Build Desktop App

```bash
npm run tauri build
```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Type-checks and builds the frontend |
| `npm run preview` | Serves the production frontend build locally |
| `npm run tauri` | Runs Tauri CLI commands |

---

## Upload Flow

```mermaid
flowchart LR
    A["User selects metadata or fills upload details"] --> B["User drops or enters local video path"]
    B --> C["React form calls Tauri upload command"]
    C --> D["Rust probes duration with ffprobe and downloads media assets"]
    D --> E["Video and assets upload through SFTP with progress events"]
    E --> F["Upload metadata and duration are sent to BudgetFlix API"]
    F --> G["Backend queues the processing job"]
    G --> H["Worker processing progress is broadcast over WebSocket"]
    H --> I["Jobs view updates per-job progress independently"]
    I --> J["Streamable jobs enable playback via /api/stream/{movieId}"]
```

---

## Roadmap

- [x] Upload progress tracking
- [x] Jobs queue view with live processing progress and retry
- [x] Streamable HLS preview playback
- [x] Light and dark console theme system
- [x] Video duration probing during upload
- [ ] Better validation and error feedback
- [ ] Media metadata editing
- [ ] Server health monitoring
- [ ] Thumbnail generation
- [ ] Multi-server configuration
- [ ] Settings screen for remote endpoints and credentials

---

## Development Status

| Field | Value |
| --- | --- |
| Version | `0.1.0` |
| Stage | Early development |
| Main focus | Upload workflow and live job monitoring |
| Platform | Desktop |

---

## Notes

This project is part of the BudgetFlix tooling ecosystem. It is currently intended for internal development and controlled upload workflows.

The backend remains the source of truth for job status, processing progress, and streamability. The frontend connects directly to the backend-provided `progressWebSocketUrl` and does not perform client-side progress calculations or send subscription JSON.
