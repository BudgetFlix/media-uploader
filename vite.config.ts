
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const host = process.env.TAURI_DEV_HOST;
const isTauri = Boolean(process.env.TAURI_ENV_PLATFORM);

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiBaseUrl =
    env.VITE_BUDGETFLIX_API_BASE_URL || "http://localhost";

  return {
    plugins: [react()],

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },

    clearScreen: false,

    server: {
      proxy: {
        "/api": {
          target: apiBaseUrl,
          changeOrigin: true,
          secure: false,
        },
        "/stream": {
          target: apiBaseUrl,
          changeOrigin: true,
          secure: false,
        },
      },

      port: isTauri ? 1420 : 5173,
      strictPort: true,
      host: isTauri ? (host || false) : "0.0.0.0",

      hmr: isTauri && host
        ? {
            protocol: "ws",
            host,
            port: 1421,
          }
        : undefined,

      watch: {
        ignored: ["**/src-tauri/**"],
        usePolling: !isTauri,
      },
    },
  };
});
