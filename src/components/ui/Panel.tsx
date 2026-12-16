import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface PanelProps {
  children: ReactNode;
  className?: string;
}

export function Panel({ children, className = "" }: PanelProps) {
  return (
    <section
      className={`overflow-hidden rounded-lg border border-base-300 bg-base-100 ${className}`}
    >
      {children}
    </section>
  );
}

interface PanelHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
}

export function PanelHeader({
  title,
  description,
  icon: Icon,
  actions,
}: PanelHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-base-300 px-5 py-4">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-base-300 bg-base-200 text-base-content/70">
            <Icon className="size-4" aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-base-content">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-xs leading-relaxed text-base-content/60">
              {description}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
