import type { LucideIcon } from "lucide-react";

export type StatusTone = "success" | "error" | "warning" | "info" | "neutral";

const toneClasses: Record<StatusTone, string> = {
  success: "border-success/25 bg-success/10 text-success",
  error: "border-error/25 bg-error/10 text-error",
  warning: "border-warning/25 bg-warning/10 text-warning",
  info: "border-info/25 bg-info/10 text-info",
  neutral: "border-base-300 bg-base-200 text-base-content/70",
};

interface StatusBadgeProps {
  tone: StatusTone;
  icon?: LucideIcon;
  children: string;
}

export function StatusBadge({ tone, icon: Icon, children }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${toneClasses[tone]}`}
    >
      {Icon && <Icon className="size-3.5 shrink-0" aria-hidden="true" />}
      {children}
    </span>
  );
}
