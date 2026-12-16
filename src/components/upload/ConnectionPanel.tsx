import { useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, Upload } from "lucide-react";
import { Panel, PanelHeader } from "@/components/ui/Panel";

interface ConnectionPanelProps {
  password: string;
  uploading: boolean;
  canUpload: boolean;
  onPasswordChange(password: string): void;
  onUpload(): void;
}

export function ConnectionPanel({
  password,
  uploading,
  canUpload,
  onPasswordChange,
  onUpload,
}: ConnectionPanelProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Panel>
      <PanelHeader
        icon={KeyRound}
        title="Connection"
        description="SFTP credentials for this upload."
      />

      <div className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <label
            htmlFor="sftp-password"
            className="mb-1.5 block text-xs font-medium text-base-content/70"
          >
            SFTP password <span className="text-error" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <input
              id="sftp-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              className="input input-bordered w-full pr-10"
              value={password}
              onChange={(event) => onPasswordChange(event.target.value)}
              autoComplete="off"
              aria-required="true"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-1 my-auto flex size-8 items-center justify-center rounded-md text-base-content/50 transition-colors hover:bg-base-200 hover:text-base-content"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-base-content/50">
            Required along with the video path and save title.
          </p>
        </div>

        <button
          className="btn btn-primary min-w-40"
          onClick={onUpload}
          disabled={!canUpload}
          type="button"
          aria-busy={uploading}
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="size-4" aria-hidden="true" />
          )}
          {uploading ? "Uploading..." : "Upload"}
        </button>
      </div>
    </Panel>
  );
}
