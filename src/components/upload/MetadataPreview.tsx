import { Film } from "lucide-react";
import { Panel, PanelHeader } from "@/components/ui/Panel";
import { PosterImage } from "@/components/ui/PosterImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatReleaseDate } from "@/utils/format";
import { UploadMetadataProps } from "./types";

export function MetadataPreview({ metadata }: UploadMetadataProps) {
  const releaseDate = formatReleaseDate(metadata?.relaseDate);

  return (
    <Panel>
      <PanelHeader
        icon={Film}
        title="Selected metadata"
        description="The poster is uploaded as poster.jpg."
      />

      {metadata ? (
        <div className="p-5">
          <div className="flex gap-3">
            <PosterImage
              src={metadata.posterPath}
              alt={metadata.title}
              className="h-32 w-24 shrink-0 rounded-md border border-base-300"
            />
            <PosterImage
              src={metadata.backgroundPath}
              alt={`${metadata.title} background`}
              className="h-32 min-w-0 flex-1 rounded-md border border-base-300"
            />
          </div>

          <div className="mt-4 min-w-0">
            <h3 className="truncate text-sm font-semibold text-base-content">
              {metadata.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-base-300 bg-base-200 px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-base-content/70">
                {metadata.mediaType || "unknown"}
              </span>
              {releaseDate && (
                <span className="text-xs text-base-content/50">
                  {releaseDate}
                </span>
              )}
            </div>
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-base-content/60">
              {metadata.overview || "No overview available."}
            </p>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={Film}
          title="No metadata selected"
          description="Search for a title to attach a poster and background."
        />
      )}
    </Panel>
  );
}
