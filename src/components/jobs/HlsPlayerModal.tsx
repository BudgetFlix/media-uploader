import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Hls from "hls.js";
import { AlertTriangle, X } from "lucide-react";

interface HlsPlayerModalProps {
  path: string;
  jobId: string;
  onClose(): void;
}

export function HlsPlayerModal({ path, jobId, onClose }: HlsPlayerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [playerError, setPlayerError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    setPlayerError(null);

    const video = videoRef.current;
    if (!video) return;

    let destroyed = false;
    let hls: Hls | null = null;
    let mediaRecoveryAttempts = 0;

    const handleVideoError = () => {
      if (destroyed) return;
      setPlayerError("Playback failed while loading the stream.");
    };

    video.addEventListener("error", handleVideoError);

    const cleanup = () => {
      destroyed = true;
      video.removeEventListener("error", handleVideoError);

      if (hls) {
        hls.destroy();
        hls = null;
      }

      video.pause();
      video.removeAttribute("src");
      video.load();
    };

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = path;
      video.load();
      return cleanup;
    }

    if (Hls.isSupported()) {
      hls = new Hls();

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal || destroyed) return;

        if (
          data.type === Hls.ErrorTypes.MEDIA_ERROR &&
          mediaRecoveryAttempts < 1
        ) {
          mediaRecoveryAttempts += 1;
          hls?.recoverMediaError();
          return;
        }

        setPlayerError(
          data.type === Hls.ErrorTypes.NETWORK_ERROR
            ? "Unable to load the stream. The stream server may be unavailable."
            : "Playback error while decoding the stream.",
        );
        hls?.destroy();
        hls = null;
      });

      hls.loadSource(path);
      hls.attachMedia(video);
      return cleanup;
    }

    setPlayerError("HLS playback is not supported in this environment.");
    return cleanup;
  }, [path]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="playback-dialog-title"
        className="w-full max-w-3xl overflow-hidden rounded-lg border border-base-300 bg-base-100 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-base-300 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="playback-dialog-title"
              className="text-sm font-semibold tracking-tight text-base-content"
            >
              Stream playback
            </h2>
            <p className="mt-0.5 truncate font-mono text-xs text-base-content/60">
              Job {jobId}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-base-content/50 transition-colors hover:bg-base-200 hover:text-base-content"
            onClick={onClose}
            aria-label="Close playback"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          {playerError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-md border border-error/25 bg-error/5 px-3 py-2.5 text-sm text-error"
            >
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{playerError}</span>
            </div>
          )}

          <video
            ref={videoRef}
            className="aspect-video w-full rounded-md bg-black"
            controls
            playsInline
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
