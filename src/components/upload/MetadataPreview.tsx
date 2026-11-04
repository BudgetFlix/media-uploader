import { Film, ImageOff } from "lucide-react";
import { UploadMetadataProps } from "./types";

export function MetadataPreview({ metadata }: UploadMetadataProps) {
    return (
        <div className="rounded-md border border-base-300 bg-base-100 p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-md bg-accent/10 text-accent">
                    <Film className="size-5" />
                </div>
                <div>
                    <h2 className="text-base font-semibold">Kivalasztott metadata</h2>
                    <p className="text-sm text-base-content/60">A poster mindig poster.jpg neven kerul fel.</p>
                </div>
            </div>

            {metadata ? (
                <>
                    <div className="flex gap-3">
                        <img
                            src={metadata.posterPath}
                            alt={metadata.title}
                            className="h-32 w-24 shrink-0 rounded-md border border-base-300 object-cover"
                        />
                        {metadata.backgroundPath ? (
                            <img
                                src={metadata.backgroundPath}
                                alt={`${metadata.title} background`}
                                className="h-32 min-w-0 flex-1 rounded-md border border-base-300 object-cover"
                            />
                        ) : (
                            <div className="flex h-32 min-w-0 flex-1 items-center justify-center rounded-md border border-dashed border-base-300 bg-base-200">
                                <ImageOff className="size-5 text-base-content/40" />
                            </div>
                        )}
                    </div>
                    <div className="mt-4 min-w-0">
                        <div className="truncate font-semibold">{metadata.title}</div>
                        <div className="mt-2 badge badge-outline">{metadata.mediaType.toUpperCase()}</div>
                        <p className="mt-4 line-clamp-4 text-sm text-base-content/60">
                            {metadata.overview || "Nincs overview adat."}
                        </p>
                    </div>
                </>
            ) : (
                <div className="rounded-md border border-dashed border-base-300 p-6 text-center text-sm text-base-content/60">
                    Meg nincs metadata kivalasztva.
                </div>
            )}
        </div>
    );
}
