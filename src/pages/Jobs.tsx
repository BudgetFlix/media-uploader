import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  FolderOpen,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel, PanelHeader } from "@/components/ui/Panel";
import { EmptyState } from "@/components/ui/EmptyState";
import { JobRow } from "@/components/jobs/JobRow";
import { HlsPlayerModal } from "@/components/jobs/HlsPlayerModal";
import { JobDto } from "@/dto/JobDto";
import { useApi } from "@/utils/api";

interface PlayerState {
  jobId: string;
  path: string;
}

function JobTableHead() {
  return (
    <thead className="text-xs uppercase tracking-wide text-base-content/50">
      <tr>
        <th scope="col" className="w-[24%]">
          Job ID
        </th>
        <th scope="col" className="w-32">
          Status
        </th>
        <th scope="col" className="w-[30%]">
          Progress
        </th>
        <th scope="col">Error</th>
        <th scope="col" className="w-28 text-right">
          Action
        </th>
      </tr>
    </thead>
  );
}

export default function Jobs() {
  const [jobs, setJobs] = useState<JobDto[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [streamLoadingId, setStreamLoadingId] = useState<string | null>(null);
  const [streamErrors, setStreamErrors] = useState<Record<string, string>>({});

  const {
    execute: executeJobs,
    loading: loadingJobs,
    error: loadError,
  } = useApi();
  const {
    execute: executeRetry,
    error: retryError,
    clearError: clearRetryError,
  } = useApi();
  const { execute: executeStream } = useApi();

  const closePlayer = useCallback(() => setPlayer(null), []);

  const clearStreamError = useCallback((jobId: string) => {
    setStreamErrors((current) => {
      if (!(jobId in current)) return current;

      const next = { ...current };
      delete next[jobId];
      return next;
    });
  }, []);

  const loadJobs = useCallback(async () => {
    clearRetryError();

    try {
      const data = await executeJobs<JobDto[]>("/api/job");
      setJobs(Array.isArray(data) ? data : []);
      setStreamErrors({});
    } catch {
      // The shared API hook exposes the error to the page.
    } finally {
      setHasLoaded(true);
    }
  }, [clearRetryError, executeJobs]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    if (!player) return;

    const currentJob = jobs.find((job) => job.id === player.jobId);
    if (!currentJob || currentJob.status !== "PROCESS") {
      setPlayer(null);
    }
  }, [jobs, player]);

  const retryJob = async (id: string) => {
    setRetryingId(id);
    clearRetryError();
    clearStreamError(id);
    setPlayer((current) => (current?.jobId === id ? null : current));

    try {
      await executeRetry<void>(`/api/job/${encodeURIComponent(id)}/retry`, {
        method: "POST",
      });
      await loadJobs();
    } catch {
      // The shared API hook exposes the error to the page.
    } finally {
      setRetryingId(null);
    }
  };

  const playJob = async (job: JobDto) => {
    if (job.movieId === null) {
      setStreamErrors((current) => ({
        ...current,
        [job.id]: "Movie ID is missing for this job.",
      }));
      return;
    }

    clearStreamError(job.id);
    setStreamLoadingId(job.id);

    try {
      const response = await executeStream<{ path: string }>(
        `/api/stream/${job.movieId}`,
      );

      if (!response?.path) {
        setStreamErrors((current) => ({
          ...current,
          [job.id]: "Stream path was not returned.",
        }));
        return;
      }

      setPlayer({ jobId: job.id, path: response.path });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : String(error || "Unable to load stream.");

      setStreamErrors((current) => ({ ...current, [job.id]: message }));
    } finally {
      setStreamLoadingId((current) => (current === job.id ? null : current));
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        eyebrow="Media pipeline"
        title="Jobs"
        description="Monitor upload registration jobs, follow processing progress and retry failed jobs."
        actions={
          <button
            className="btn btn-outline btn-sm gap-2"
            onClick={() => void loadJobs()}
            disabled={loadingJobs}
            type="button"
          >
            {loadingJobs ? (
              <Loader2
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <RefreshCw className="size-4" aria-hidden="true" />
            )}
            Refresh
          </button>
        }
      />

      {retryError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-error/25 bg-error/5 px-3 py-2.5 text-sm text-error"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>{retryError}</span>
        </div>
      )}

      {loadError && jobs.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-error/25 bg-error/5 px-3 py-2.5 text-sm text-error"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>Could not refresh jobs: {loadError}</span>
        </div>
      )}

      <Panel>
        <PanelHeader
          icon={FolderOpen}
          title="Job queue"
          description="Upload registration jobs and their processing status."
          actions={
            hasLoaded && jobs.length > 0 ? (
              <span className="rounded-full border border-base-300 bg-base-200 px-2 py-0.5 text-xs font-medium text-base-content/60">
                {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
              </span>
            ) : undefined
          }
        />

        {loadingJobs && !hasLoaded ? (
          <div
            className="overflow-x-auto"
            aria-busy="true"
            aria-label="Loading jobs"
          >
            <table className="table">
              <JobTableHead />
              <tbody>
                {[0, 1, 2, 3].map((row) => (
                  <tr key={row} className="animate-pulse">
                    <td>
                      <div className="h-4 w-48 max-w-full rounded bg-base-200" />
                    </td>
                    <td>
                      <div className="h-5 w-24 rounded-full bg-base-200" />
                    </td>
                    <td>
                      <div className="space-y-1.5">
                        <div className="h-3 w-28 rounded bg-base-200" />
                        <div className="h-1.5 w-full max-w-40 rounded-full bg-base-200" />
                      </div>
                    </td>
                    <td>
                      <div className="h-4 w-40 max-w-full rounded bg-base-200" />
                    </td>
                    <td>
                      <div className="ml-auto h-7 w-16 rounded bg-base-200" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : loadError && jobs.length === 0 ? (
          <EmptyState
            tone="error"
            icon={AlertTriangle}
            title="Failed to load jobs"
            description={loadError}
            action={
              <button
                className="btn btn-outline btn-sm gap-2"
                onClick={() => void loadJobs()}
                disabled={loadingJobs}
                type="button"
              >
                {loadingJobs ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RefreshCw className="size-4" aria-hidden="true" />
                )}
                Retry
              </button>
            }
          />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No jobs found"
            description="Upload a video to register the first processing job."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <JobTableHead />
              <tbody>
                {jobs.map((job) => (
                  <JobRow
                    key={job.id}
                    job={job}
                    retrying={retryingId === job.id}
                    retryDisabled={retryingId !== null}
                    onRetry={(id) => void retryJob(id)}
                    onPlay={(jobDto) => void playJob(jobDto)}
                    streamLoading={streamLoadingId === job.id}
                    streamError={streamErrors[job.id] ?? null}
                    playbackActive={player?.jobId === job.id}
                    onPlaybackClose={closePlayer}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {player && (
        <HlsPlayerModal
          path={player.path}
          jobId={player.jobId}
          onClose={closePlayer}
        />
      )}
    </section>
  );
}
