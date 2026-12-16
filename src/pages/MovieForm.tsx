import { DragEvent, useEffect, useMemo, useState } from "react";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { useUpload } from "@/context/UploadContext";
import MetadataSearch from "@/components/MetadataSearch";
import { Toast } from "@/components/Toast";
import { ConnectionPanel } from "@/components/upload/ConnectionPanel";
import { MediaDetailsPanel } from "@/components/upload/MediaDetailsPanel";
import { MetadataPreview } from "@/components/upload/MetadataPreview";
import { UploadHeader } from "@/components/upload/UploadHeader";
import { UploadPreview } from "@/components/upload/UploadPreview";
import { ToastType, UploadFormState } from "@/components/upload/types";
import { MetadataResult } from "@/dto/MetadataResult";
import { formatReleaseDate } from "@/utils/format";

const initialForm: UploadFormState = {
  filePath: "",
  fileName: "",
  type: "MOVIE",
};

function toSaveName(title: string) {
  return title;
}

export default function UploadForm() {
  const [form, setForm] = useState<UploadFormState>(initialForm);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<ToastType>("success");
  const [password, setPassword] = useState("");
  const [metadata, setMetadata] = useState<MetadataResult | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const { isUploading, startUpload } = useUpload();

  const canUpload = useMemo(
    () =>
      form.filePath.trim().length > 0 &&
      form.fileName.trim().length > 0 &&
      password.trim().length > 0 &&
      !isUploading,
    [form.filePath, form.fileName, password, isUploading],
  );

  const showToast = (message: string, type: ToastType) => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  const selectMetadata = (nextMetadata: MetadataResult) => {
    setMetadata(nextMetadata);
    setForm((current) => ({
      ...current,
      fileName: toSaveName(nextMetadata.title) || current.fileName,
    }));
  };

  const selectSingleVideoPath = (paths: string[]) => {
    if (form.type === "MOVIE" && paths.length !== 1) {
      showToast("Select exactly one video file for a movie upload.", "error");
      return;
    }

    const [path] = paths;

    if (!path) return;

    setForm((current) => ({
      ...current,
      filePath: path,
    }));
  };

  const handleBrowserDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);

    const files = Array.from(event.dataTransfer.files);

    if (files.length === 0) return;

    selectSingleVideoPath(files.map((file) => file.name));
  };

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    let mounted = true;

    const setupDragDrop = async () => {
      try {
        const cleanup = await getCurrentWebview().onDragDropEvent((event) => {
          if (event.payload.type === "enter" || event.payload.type === "over") {
            setDragActive(true);
            return;
          }

          if (event.payload.type === "leave") {
            setDragActive(false);
            return;
          }

          if (event.payload.type === "drop") {
            setDragActive(false);
            selectSingleVideoPath(event.payload.paths);
          }
        });

        if (mounted) {
          unlisten = cleanup;
        } else {
          cleanup();
        }
      } catch {
        // Plain Vite development still supports the local browser drop fallback.
      }
    };

    void setupDragDrop();

    return () => {
      mounted = false;
      unlisten?.();
    };
  }, [form.type]);

  async function handleUpload() {
    if (!canUpload) {
      showToast(
        "Enter the video file path, save title and SFTP password.",
        "error",
      );
      return;
    }

    setToastVisible(false);

    try {
      await startUpload({
        filePath: form.filePath.trim(),
        title: form.fileName.trim(),
        videoType: form.type,
        password,
        posterUrl: metadata?.posterPath ?? null,
        backgroundUrl: metadata?.backgroundPath ?? null,
        metadataTitle: metadata?.title ?? null,
        metadataReleaseDate: formatReleaseDate(metadata?.relaseDate),
        metadataOverview: metadata?.overview ?? null,
      });

      showToast("Upload completed.", "success");
    } catch (err) {
      console.error("Upload error", err);
      showToast(String(err), "error");
    }
  }

  return (
    <>
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <UploadHeader type={form.type} />

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="space-y-6">
            <MediaDetailsPanel
              form={form}
              dragActive={dragActive}
              onFormChange={setForm}
              onDragActiveChange={setDragActive}
              onDrop={handleBrowserDrop}
            />

            <ConnectionPanel
              password={password}
              uploading={isUploading}
              canUpload={canUpload}
              onPasswordChange={setPassword}
              onUpload={handleUpload}
            />

            <UploadPreview form={form} metadata={metadata} />
          </div>

          <aside className="space-y-6">
            <MetadataSearch
              onSelect={selectMetadata}
              selectedId={metadata?.id ?? null}
            />
            <MetadataPreview metadata={metadata} />
          </aside>
        </div>
      </section>

      <Toast
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onClose={() => setToastVisible(false)}
      />
    </>
  );
}
