import { useEffect, useState } from "react";

export type JobProgressConnectionState =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "closed";

export interface UseJobProgressResult {
  completedSegments: number;
  percentage: number;
  streamable: boolean;
  connectionState: JobProgressConnectionState;
  error: string | null;
}

const BASE_RECONNECT_DELAY_MS = 1_000;
const MAX_RECONNECT_DELAY_MS = 30_000;

export function useJobProgress(
  progressWebSocketUrl: string | null,
  enabled: boolean,
): UseJobProgressResult {
  const [completedSegments, setCompletedSegments] = useState(0);
  const [percentage, setPercentage] = useState(0);
  const [streamable, setStreamable] = useState(false);
  const [connectionState, setConnectionState] =
    useState<JobProgressConnectionState>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCompletedSegments(0);
    setPercentage(0);
    setStreamable(false);
    setConnectionState("idle");
    setError(null);

    if (!enabled || !progressWebSocketUrl) {
      return;
    }

    let stopped = false;
    let receivedError = false;
    let attempt = 0;
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const clearReconnectTimer = () => {
      if (reconnectTimer !== null) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const closeSocket = () => {
      if (!socket) return;

      const current = socket;
      socket = null;
      current.onopen = null;
      current.onmessage = null;
      current.onerror = null;
      current.onclose = null;

      if (
        current.readyState === WebSocket.CONNECTING ||
        current.readyState === WebSocket.OPEN
      ) {
        current.close();
      }
    };

    const scheduleReconnect = () => {
      if (stopped || receivedError) return;

      clearReconnectTimer();
      const delay = Math.min(
        BASE_RECONNECT_DELAY_MS * 2 ** attempt,
        MAX_RECONNECT_DELAY_MS,
      );
      attempt += 1;
      setConnectionState("reconnecting");

      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, delay);
    };

    const connect = () => {
      if (stopped || receivedError) return;

      let nextSocket: WebSocket;
      try {
        nextSocket = new WebSocket(progressWebSocketUrl);
      } catch {
        setError("Invalid progress WebSocket URL.");
        setConnectionState("closed");
        return;
      }

      socket = nextSocket;
      setConnectionState(attempt === 0 ? "connecting" : "reconnecting");

      nextSocket.onopen = () => {
        if (stopped || socket !== nextSocket) return;
        attempt = 0;
        setConnectionState("connected");
      };

      nextSocket.onmessage = (event) => {
        if (stopped || socket !== nextSocket) return;

        let payload: unknown;
        try {
          payload = JSON.parse(String(event.data));
        } catch {
          return;
        }

        if (!payload || typeof payload !== "object") return;

        const message = payload as {
          type?: unknown;
          completedSegments?: unknown;
          percentage?: unknown;
          streamable?: unknown;
          message?: unknown;
        };

        if (message.type === "progress") {
          const nextSegments = Number(message.completedSegments);
          const nextPercentage = Number(message.percentage);

          if (Number.isFinite(nextSegments)) {
            setCompletedSegments(nextSegments);
          }
          if (Number.isFinite(nextPercentage)) {
            setPercentage(nextPercentage);
          }
          setStreamable(message.streamable === true);
          return;
        }

        if (message.type === "error") {
          receivedError = true;
          clearReconnectTimer();

          const errorMessage =
            typeof message.message === "string" &&
            message.message.trim().length > 0
              ? message.message
              : "Job progress error.";

          setError(errorMessage);
          setConnectionState("closed");

          if (nextSocket.readyState === WebSocket.OPEN) {
            nextSocket.close();
          }
        }
      };

      nextSocket.onerror = () => {
        if (stopped || receivedError || socket !== nextSocket) return;
        setConnectionState("reconnecting");
      };

      nextSocket.onclose = (event) => {
        if (stopped || socket !== nextSocket) return;
        socket = null;

        if (event.code === 4404) {
          if (!receivedError) {
            setError((current) => current ?? "Job not found");
          }
          setConnectionState("closed");
          return;
        }

        if (receivedError) {
          return;
        }

        scheduleReconnect();
      };
    };

    // Defer the initial connection so React StrictMode's dev double-mount
    // cleanup can cancel the first attempt before a socket is created.
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, 0);

    return () => {
      stopped = true;
      clearReconnectTimer();
      closeSocket();
    };
  }, [enabled, progressWebSocketUrl]);

  return {
    completedSegments,
    percentage,
    streamable,
    connectionState,
    error,
  };
}
