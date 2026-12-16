import { useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Loader2,
  Play,
  RotateCcw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { JobDto, JobStatus } from "@/dto/JobDto";
import { useJobProgress } from "@/hooks/useJobProgress";
import { StatusBadge, StatusTone } from "@/components/ui/StatusBadge";

const statusConfig: Record<
  JobStatus,
  { label: string; tone: StatusTone; icon: LucideIcon }
> = {
  DONE: { label: "Completed", tone: "success", icon: CheckCircle2 },
  ERROR: { label: "Error", tone: "error", icon: AlertTriangle },
  PROCESS: { label: "Processing", tone: "warning", icon: Clock3 },
};

function statusDetails(status: JobStatus) {
  return (
    statusConfig[status] ?? {
      label: "Unknown",
      tone: "neutral" as StatusTone,
      icon: AlertTriangle,
    }
  );
}

interface JobRowProps {
  job: JobDto;
  retrying: boolean;
  retryDisabled: boolean;
  onRetry(id: string): void;
  onPlay(job: JobDto): void;
  streamLoading: boolean;
  streamError: string | null;
  playbackActive: boolean;
  onPlaybackClose(): void;
}

export function JobRow({
  job,
  retrying,
  retryDisabled,
  onRetry,
  onPlay,
  streamLoading,
  streamError,
  playbackActive,
  onPlaybackClose,
}: JobRowProps) {
  const details = statusDetails(job.status);
  const progress = useJobProgress(
    job.progressWebSocketUrl,
    job.status === "PROCESS",
  );

  useEffect(() => {
    if (
      playbackActive &&
      (job.status !== "PROCESS" || !progress.streamable)
    ) {
      onPlaybackClose();
    }
  }, [job.status, onPlaybackClose, playbackActive, progress.streamable]);

  const clampedPercentage = Math.min(
    100,
    Math.max(0, Number.isFinite(progress.percentage) ? progress.percentage : 0),
  );
  const showConnectionState =
    progress.connectionState === "connecting" ||
    progress.connectionState === "reconnecting";

  return (
    <tr className="hover:bg-base-200/50">
      <td className="whitespace-nowrap font-mono text-xs text-base-content sm:text-sm">
        {job.id}
      </td>

      <td>
        <StatusBadge tone={details.tone} icon={details.icon}>
          {details.label}
        </StatusBadge>
      </td>

      <td className="min-w-[220px] max-w-md">
        {job.status === "PROCESS" ? (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-base-content/60">
              <span>
                {clampedPercentage}% · {progress.completedSegments} segments
              </span>

              {progress.streamable ? (
                <span className="inline-flex items-center gap-1 font-medium text-success">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Streamable
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-base-content/50">
                  <Clock3 className="size-3.5" aria-hidden="true" />
                  Preparing stream
                </span>
              )}
            </div>

            <progress
              className={`progress w-full ${
                progress.streamable ? "progress-success" : "progress-primary"
              }`}
              value={clampedPercentage}
              max={100}
              aria-label={`Job ${job.id} progress`}
            />

            {showConnectionState && (
              <p
                className="flex items-center gap-1.5 text-xs text-base-content/50"
                role="status"
                aria-live="polite"
              >
                <Loader2
                  className="size-3 animate-spin"
                  aria-hidden="true"
                />
                {progress.connectionState === "connecting"
                  ? "Connecting"
                  : "Reconnecting"}
              </p>
            )}

            {progress.error && (
              <p
                className="flex items-start gap-1.5 text-xs text-error"
                role="alert"
              >
                <AlertTriangle
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{progress.error}</span>
              </p>
            )}
          </div>
        ) : (
          <span className="text-xs text-base-content/40">—</span>
        )}
      </td>

      <td className="max-w-md whitespace-normal text-sm text-base-content/70">
        {job.errorMsg || <span className="text-base-content/40">—</span>}
      </td>

      <td className="text-right">
        <div className="flex flex-col items-end gap-1">
          {job.status === "ERROR" ? (
            <button
              className="btn btn-outline btn-sm gap-1.5"
              onClick={() => onRetry(job.id)}
              disabled={retryDisabled}
              type="button"
              aria-busy={retrying}
            >
              {retrying ? (
                <Loader2
                  className="size-3.5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <RotateCcw className="size-3.5" aria-hidden="true" />
              )}
              Retry
            </button>
          ) : job.status === "PROCESS" && progress.streamable === true ? (
            <button
              className="btn btn-primary btn-sm gap-1.5"
              onClick={() => onPlay(job)}
              disabled={streamLoading || job.movieId === null}
              type="button"
              aria-busy={streamLoading}
            >
              {streamLoading ? (
                <Loader2
                  className="size-3.5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Play
                  className="size-3.5 fill-current"
                  aria-hidden="true"
                />
              )}
              Play
            </button>
          ) : (
            <span className="text-xs text-base-content/30">—</span>
          )}

          {streamError && job.status === "PROCESS" && (
            <p
              className="max-w-48 text-right text-xs text-error"
              role="alert"
            >
              {streamError}
            </p>
          )}
        </div>
      </td>
    </tr>
  );
}
