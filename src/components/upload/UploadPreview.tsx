import { CheckCircle2, Server } from "lucide-react";
import { MetadataResult } from "@/dto/MetadataResult";
import { UploadFormState } from "./types";

interface UploadPreviewProps {
    form: UploadFormState;
    metadata: MetadataResult | null;
}

export function UploadPreview({ form, metadata }: UploadPreviewProps) {
    return (
        <div className="rounded-md border border-base-300 bg-base-200 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Server className="size-4" />
                Upload job elonezet
            </div>
            <dl className="grid gap-3 text-sm md:grid-cols-3">
                <div>
                    <dt className="text-base-content/60">Fajl</dt>
                    <dd className="truncate font-medium">{form.filePath || "-"}</dd>
                </div>
                <div>
                    <dt className="text-base-content/60">Cim</dt>
                    <dd className="truncate font-medium">{form.fileName || "-"}</dd>
                </div>
                <div>
                    <dt className="text-base-content/60">Poster</dt>
                    <dd className="flex items-center gap-2 font-medium">
                        {metadata ? (
                            <>
                                <CheckCircle2 className="size-4 text-success" />
                                Kivalasztva
                            </>
                        ) : (
                            "-"
                        )}
                    </dd>
                </div>
            </dl>
        </div>
    );
}
