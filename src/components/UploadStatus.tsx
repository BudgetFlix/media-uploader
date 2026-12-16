import { AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";
import { useUpload } from "@/context/UploadContext";
import { formatMegabytes } from "@/utils/format";

export default function UploadStatus() {
  const { activeUpload, clearUpload } = useUpload();

  if (!activeUpload) return null;

  const uploading = activeUpload.status === "uploading";
  const error = activeUpload.status === "error";
  const percent = Math.min(100, Math.max(0, activeUpload.percent));
  const title = uploading
    ? "Upload in progress"
    : error
      ? "Upload failed"
      : "Upload completed";

  return (
    <div
      className={`border-b border-base-300 ${
        error ? "bg-error/[0.04]" : "bg-base-100"
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto flex w-full max-w-7xl items-start gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {uploading ? (
          <Loader2
            className="mt-0.5 size-4 shrink-0 animate-spin text-primary"
            aria-hidden="true"
          />
        ) : error ? (
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-error"
            aria-hidden="true"
          />
        ) : (
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0 text-success"
            aria-hidden="true"
          />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <p className="text-sm font-medium text-base-content">{title}</p>
            <p className="truncate text-xs text-base-content/60">
              {activeUpload.title} · {activeUpload.fileName}
            </p>
          </div>

          {activeUpload.error && (
            <p className="mt-1 break-words text-xs text-error">
              {activeUpload.error}
            </p>
          )}

          {activeUpload.totalBytes > 0 && (
            <div className="mt-2">
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-base-300"
                role="progressbar"
                aria-label="Upload progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(percent)}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ${
                    error ? "bg-error" : "bg-primary"
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="mt-1.5 flex flex-wrap justify-between gap-x-3 gap-y-0.5 text-xs text-base-content/60">
                <span>
                  {Math.round(percent)}% ·{" "}
                  {formatMegabytes(activeUpload.transferredBytes)} /{" "}
                  {formatMegabytes(activeUpload.totalBytes)} MB
                </span>
                <span className="inline-flex items-center gap-2">
                  <span>
                    {activeUpload.speedMegabytesPerSecond.toFixed(2)} MB/s
                  </span>
                  <span className="capitalize text-base-content/50">
                    {activeUpload.phase}
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>

        {!uploading && (
          <button
            className="flex size-7 shrink-0 items-center justify-center rounded-md text-base-content/50 transition-colors hover:bg-base-200 hover:text-base-content"
            onClick={clearUpload}
            type="button"
            aria-label="Dismiss upload status"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
