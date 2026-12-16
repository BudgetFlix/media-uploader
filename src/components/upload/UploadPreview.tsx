import { CheckCircle2, Server } from "lucide-react";
import { MetadataResult } from "@/dto/MetadataResult";
import { Panel, PanelHeader } from "@/components/ui/Panel";
import { UploadFormState } from "./types";

interface UploadPreviewProps {
  form: UploadFormState;
  metadata: MetadataResult | null;
}

export function UploadPreview({ form, metadata }: UploadPreviewProps) {
  const typeLabel = form.type === "MOVIE" ? "Movie" : form.type;

  return (
    <Panel>
      <PanelHeader
        icon={Server}
        title="Upload job summary"
        description="Values sent with the upload request."
      />

      <dl className="grid gap-4 px-5 py-4 text-sm sm:grid-cols-2">
        <div className="min-w-0 sm:col-span-2">
          <dt className="text-xs font-medium text-base-content/50">
            Video file
          </dt>
          <dd className="mt-1 break-all font-mono text-xs text-base-content">
            {form.filePath || "No file selected"}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-base-content/50">
            Save title
          </dt>
          <dd className="mt-1 truncate font-medium text-base-content">
            {form.fileName || "Not set"}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-base-content/50">
            Media type
          </dt>
          <dd className="mt-1 font-medium text-base-content">{typeLabel}</dd>
        </div>

        <div className="min-w-0 sm:col-span-2">
          <dt className="text-xs font-medium text-base-content/50">
            Metadata
          </dt>
          <dd className="mt-1 font-medium text-base-content">
            {metadata ? (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <CheckCircle2
                  className="size-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span className="truncate">{metadata.title}</span>
              </span>
            ) : (
              <span className="text-base-content/60">Not selected</span>
            )}
          </dd>
        </div>
      </dl>
    </Panel>
  );
}
