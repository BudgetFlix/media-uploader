import { DragEvent } from "react";
import { FileVideo, MousePointer2 } from "lucide-react";
import { UploadFormState } from "./types";

interface MediaDetailsPanelProps {
    form: UploadFormState;
    dragActive: boolean;
    onFormChange(form: UploadFormState): void;
    onDragActiveChange(active: boolean): void;
    onDrop(event: DragEvent<HTMLDivElement>): void;
}

export function MediaDetailsPanel({
    form,
    dragActive,
    onFormChange,
    onDragActiveChange,
    onDrop,
}: MediaDetailsPanelProps) {
    return (
        <div className="rounded-md border border-base-300 bg-base-100 p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <FileVideo className="size-5" />
                </div>
                <div>
                    <h2 className="text-base font-semibold">Media adatok</h2>
                    <p className="text-sm text-base-content/60">A feltoltendo video alapadatai.</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="form-control md:col-span-2">
                    <span className="label-text mb-2 font-medium">Video fajl utvonala</span>
                    <div
                        className={`rounded-md border border-dashed p-4 transition ${
                            dragActive ? "border-primary bg-primary/10" : "border-base-300 bg-base-200"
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
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-md bg-base-100 text-primary">
                                <MousePointer2 className="size-5" />
                            </div>
                            <div className="min-w-0">
                                <div className="text-sm font-semibold">Huzd ide a video fajlt</div>
                                <div className="truncate text-xs text-base-content/60">
                                    {form.filePath || "Movie tipusnal csak egy fajl valaszthato."}
                                </div>
                            </div>
                        </div>
                    </div>

                    <input
                        type="text"
                        className="input input-bordered mt-3 w-full"
                        placeholder="C:\\media\\movie.mp4"
                        value={form.filePath}
                        onChange={(event) => onFormChange({ ...form, filePath: event.target.value })}
                    />
                </div>

                <label className="form-control">
                    <span className="label-text mb-2 font-medium">Mentesi cim</span>
                    <input
                        type="text"
                        className="input input-bordered w-full"
                        placeholder="movie_title_2026"
                        value={form.fileName}
                        onChange={(event) => onFormChange({ ...form, fileName: event.target.value })}
                    />
                </label>

                <label className="form-control">
                    <span className="label-text mb-2 font-medium">Media tipus</span>
                    <select
                        name="type"
                        id="type"
                        className="select select-bordered w-full"
                        value={form.type}
                        onChange={(event) => onFormChange({ ...form, type: event.target.value })}
                    >
                        <option value="MOVIE">Film</option>
                    </select>
                </label>
            </div>
        </div>
    );
}
