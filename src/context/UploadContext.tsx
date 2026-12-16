import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

export interface UploadRequest {
    filePath: string;
    title: string;
    videoType: string;
    password: string;
    posterUrl: string | null;
    backgroundUrl: string | null;
    metadataTitle: string | null;
    metadataReleaseDate: string | null;
    metadataOverview: string | null;
}

export interface ActiveUpload {
    title: string;
    fileName: string;
    startedAt: number;
    status: "uploading" | "completed" | "error";
    error: string | null;
    phase: string;
    percent: number;
    transferredBytes: number;
    totalBytes: number;
    speedMegabytesPerSecond: number;
}

interface UploadProgress {
    phase: string;
    transferredBytes: number;
    totalBytes: number;
    percent: number;
    speedMegabytesPerSecond: number;
}

interface UploadContextValue {
    activeUpload: ActiveUpload | null;
    isUploading: boolean;
    startUpload(request: UploadRequest): Promise<void>;
    clearUpload(): void;
}

const UploadContext = createContext<UploadContextValue | null>(null);

export function UploadProvider({ children }: { children: ReactNode }) {
    const [activeUpload, setActiveUpload] = useState<ActiveUpload | null>(null);

    useEffect(() => {
        let mounted = true;
        let unlisten: (() => void) | undefined;

        listen<UploadProgress>("upload-progress", (event) => {
            if (!mounted) return;

            setActiveUpload((current) =>
                current?.status === "uploading" ? { ...current, ...event.payload } : current,
            );
        })
            .then((cleanup) => {
                if (mounted) {
                    unlisten = cleanup;
                } else {
                    cleanup();
                }
            })
            .catch(() => {
                // Browser development does not provide Tauri event support.
            });

        return () => {
            mounted = false;
            unlisten?.();
        };
    }, []);

    const startUpload = async (request: UploadRequest) => {
        if (activeUpload?.status === "uploading") {
            throw new Error("An upload is already in progress.");
        }

        const upload = {
            title: request.title,
            fileName: request.filePath.split(/[\\/]/).pop() || request.filePath,
            startedAt: Date.now(),
            status: "uploading" as const,
            error: null,
            phase: "starting",
            percent: 0,
            transferredBytes: 0,
            totalBytes: 0,
            speedMegabytesPerSecond: 0,
        };

        setActiveUpload(upload);

        try {
            await invoke("upload_sftp_job", { ...request });
            setActiveUpload((current) =>
                current?.startedAt === upload.startedAt
                    ? { ...current, status: "completed", phase: "completed", percent: 100 }
                    : current,
            );
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            setActiveUpload((current) =>
                current?.startedAt === upload.startedAt
                    ? { ...current, status: "error", error: message }
                    : current,
            );
            throw error;
        }
    };

    return (
        <UploadContext.Provider
            value={{
                activeUpload,
                isUploading: activeUpload?.status === "uploading",
                startUpload,
                clearUpload: () => setActiveUpload(null),
            }}
        >
            {children}
        </UploadContext.Provider>
    );
}

export function useUpload() {
    const context = useContext(UploadContext);

    if (!context) {
        throw new Error("useUpload must be used inside UploadProvider");
    }

    return context;
}
