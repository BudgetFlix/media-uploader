import { Server } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

interface UploadHeaderProps {
  type: string;
}

export function UploadHeader({ type }: UploadHeaderProps) {
  const typeLabel = type === "MOVIE" ? "Movie" : type;

  return (
    <PageHeader
      eyebrow="Media pipeline"
      title="Upload media"
      description="Select a local video, attach metadata and register a processing job."
      actions={
        <>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-base-300 bg-base-100 px-2.5 py-1.5 text-xs font-medium text-base-content/70">
            <Server className="size-3.5 text-base-content/50" aria-hidden="true" />
            SFTP inbox
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-base-300 bg-base-100 px-2.5 py-1.5 text-xs font-medium text-base-content/70">
            Type
            <span className="font-semibold text-base-content">{typeLabel}</span>
          </span>
        </>
      }
    />
  );
}
