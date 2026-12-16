import { DragEvent } from "react";
import { FileVideo, MousePointer2 } from "lucide-react";
import { Panel, PanelHeader } from "@/components/ui/Panel";
import { UploadFormState } from "./types";

interface MediaDetailsPanelProps {
  form: UploadFormState;
  dragActive: boolean;
  onFormChange(form: UploadFormState): void;
  onDragActiveChange(active: boolean): void;
  onDrop(event: DragEvent<HTMLDivElement>): void;
}

const labelClass =
  "mb-1.5 block text-xs font-medium text-base-content/70";

export function MediaDetailsPanel({
  form,
  dragActive,
  onFormChange,
  onDragActiveChange,
  onDrop,
}: MediaDetailsPanelProps) {
  return (
    <Panel>
      <PanelHeader
        icon={FileVideo}
        title="Media details"
        description="Source file and save name for the upload job."
      />

      <div className="grid gap-4 p-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor="video-file-path" className={labelClass}>
            Video file path <span className="text-error" aria-hidden="true">*</span>
          </label>
          <div
            className={`rounded-md border border-dashed p-4 transition-colors ${
              dragActive
                ? "border-primary bg-primary/5"
                : "border-base-300 bg-base-200/60"
            }`}
            onDragEnter={(event) => {
              event.preventDefault();
              onDragActiveChange(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              onDragActiveChange(true);
            }}
            onDragLeave={() => onDragActiveChange(false)}
            onDrop={onDrop}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-base-300 bg-base-100 text-base-content/60">
                <MousePointer2 className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-base-content">
                  {dragActive
                    ? "Drop to select the video file"
                    : "Drag and drop the video file here"}
                </p>
                <p
                  className={`mt-0.5 truncate text-xs ${
                    form.filePath
                      ? "font-mono text-base-content/70"
                      : "text-base-content/50"
                  }`}
                  title={form.filePath || undefined}
                >
                  {form.filePath || "or enter its absolute path below"}
                </p>
              </div>
            </div>
          </div>

          <input
            id="video-file-path"
            type="text"
            className="input input-bordered mt-3 w-full"
            placeholder="C:\media\movie.mp4"
            value={form.filePath}
            onChange={(event) =>
              onFormChange({ ...form, filePath: event.target.value })
            }
            aria-required="true"
          />
        </div>

        <div>
          <label htmlFor="save-name" className={labelClass}>
            Save title <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="save-name"
            type="text"
            className="input input-bordered w-full"
            placeholder="movie_title_2026"
            value={form.fileName}
            onChange={(event) =>
              onFormChange({ ...form, fileName: event.target.value })
            }
            aria-required="true"
          />
        </div>

        <div>
          <label htmlFor="media-type" className={labelClass}>
            Media type
          </label>
          <select
            id="media-type"
            name="type"
            className="select select-bordered w-full"
            value={form.type}
            onChange={(event) =>
              onFormChange({ ...form, type: event.target.value })
            }
          >
            <option value="MOVIE">Movie</option>
          </select>
        </div>
      </div>
    </Panel>
  );
}
