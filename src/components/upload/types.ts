import { MetadataResult } from "@/dto/MetadataResult";

export interface UploadFormState {
    filePath: string;
    fileName: string;
    type: string;
}

export type ToastType = "success" | "error";

export interface UploadMetadataProps {
    metadata: MetadataResult | null;
}
