import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: "default" | "error";
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = "default",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      {Icon && (
        <div
          className={`mb-3 flex size-9 items-center justify-center rounded-md border ${
            tone === "error"
              ? "border-error/25 bg-error/5 text-error"
              : "border-base-300 bg-base-200 text-base-content/50"
          }`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </div>
      )}
      <p className="text-sm font-medium text-base-content">{title}</p>
      {description && (
        <p className="mt-1 max-w-md text-sm text-base-content/60">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
