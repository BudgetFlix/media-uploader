import { useEffect, useRef } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

interface ToastProps {
  message: string;
  type: "success" | "error";
  visible: boolean;
  onClose: () => void;
}

export function Toast({ message, type, visible, onClose }: ToastProps) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!visible) return;

    const timer = setTimeout(() => {
      onCloseRef.current();
    }, 4000);

    return () => clearTimeout(timer);
  }, [visible, message, type]);

  if (!visible) return null;

  const success = type === "success";
  const Icon = success ? CheckCircle2 : AlertTriangle;

  return (
    <div
      className="fixed right-4 top-4 z-50 w-[calc(100%-2rem)] max-w-sm sm:right-6 sm:top-5"
      role="region"
      aria-label="Notifications"
    >
      <div
        role={success ? "status" : "alert"}
        aria-live={success ? "polite" : "assertive"}
        className={`flex items-start gap-3 rounded-lg border bg-base-100 p-3.5 shadow-lg ${
          success ? "border-success/30" : "border-error/30"
        }`}
      >
        <Icon
          className={`mt-0.5 size-4 shrink-0 ${
            success ? "text-success" : "text-error"
          }`}
          aria-hidden="true"
        />
        <p className="min-w-0 flex-1 break-words text-sm font-medium text-base-content">
          {message}
        </p>
        <button
          type="button"
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-base-content/50 transition-colors hover:bg-base-200 hover:text-base-content"
          onClick={onClose}
          aria-label="Dismiss notification"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
