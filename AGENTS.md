# AGENTS.md

BudgetFlix Media Uploader — a Tauri 2 desktop app (React 19 + TypeScript + Vite) that uploads videos to an SFTP inbox and registers a job with the BudgetFlix backend API.

## Commands

- `npm run dev` — Vite dev server only (browser). Tauri IPC commands will NOT work here.
- `npm run tauri dev` — full desktop app; runs `npm run dev` + cargo. Use this to test actual uploads.
- `npm run build` — **`tsc && vite build`**: this is the type-check (there is no separate `typecheck` script). This is the only verification gate.
- `npm run tauri build` — builds the native bundle.

There is **no test suite and no linter** configured. Do not invent one; verify with `npm run build`.

## Structure / boundaries

- `src/` — React frontend. Entry: `src/main.tsx` -> `src/App.tsx` -> `src/pages/MovieForm.tsx` (the upload form).
- `src-tauri/` — Rust shell. `src-tauri/src/lib.rs` registers the only command, `upload_sftp_job`; the actual SFTP/API logic is in `src-tauri/src/sftp.rs`.
- Frontend calls the Rust command via `invoke("upload_sftp_job", { filePath, title, videoType, password, ... })` in `MovieForm.tsx:137`. Tauri auto-converts the camelCase JS keys to snake_case Rust params (`file_path`, etc.) — keep keys camelCase on the JS side.

## Environment (two separate consumers)

Copy `.env.sample` to `.env` (gitignored; commit only `.env.sample`).

- **Rust side** reads `BUDGETFLIX_*` vars (`BUDGETFLIX_SFTP_HOST/PORT/USERNAME`, `BUDGETFLIX_REMOTE_INBOX_DIR`, `BUDGETFLIX_POSTER_FILE_NAME`, `BUDGETFLIX_BACKGROUND_FILE_NAME` (optional, default `background.jpg`), `BUDGETFLIX_UPLOAD_API_URL`) via `dotenvy` in `sftp.rs:47`. It loads `.env` from the current working dir **and the parent dir** (`env_file_candidates`). `.env` must be at the project root (or one level up) for the Tauri process to pick it up.
- **Frontend / Vite** reads only `VITE_BUDGETFLIX_API_BASE_URL` as the `/api` dev proxy target (`vite.config.ts:11`).

The login `password` is user-entered in the form and passed to `invoke`; it is NOT an env var.

## Toolchain quirks

- Vite dev server is hard-pinned to port **1420** (`strictPort: true`) because Tauri expects it (`tauri.conf.json`). HMR websocket uses 1421.
- Path alias `@/*` -> `src/*` is configured in both `vite.config.ts` and `tsconfig.json`. Use `@/` imports.
- `src-tauri/target` and `src-tauri/gen` are gitignored; native build output lives there.
- Tailwind v4 via `@tailwindcss/postcss` + daisyUI v5. UI text is mixed **Hungarian** (form validation/error messages) and English.
- Plain `npm run dev` still works in a browser because drag-and-drop falls back to the browser HTML5 drop handler (`MovieForm.tsx:118-120`); Tauri's `getCurrentWebview().onDragDropEvent` silently fails outside the shell.
- `npm run build` (tsc) errors on unused locals/parameters (`noUnusedLocals`, `noUnusedParameters` in `tsconfig.json`).
