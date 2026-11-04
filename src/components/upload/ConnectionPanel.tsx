import { KeyRound, Loader2, Upload } from "lucide-react";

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
    return (
        <div className="rounded-md border border-base-300 bg-base-100 p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-md bg-secondary/10 text-secondary">
                    <KeyRound className="size-5" />
                </div>
                <div>
                    <h2 className="text-base font-semibold">Kapcsolat</h2>
                    <p className="text-sm text-base-content/60">Ez a jelszo csak az SFTP feltolteshez kell.</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
                <label className="form-control">
                    <span className="label-text mb-2 font-medium">SFTP jelszo</span>
                    <input
                        type="password"
                        placeholder="Jelszo"
                        className="input input-bordered w-full"
                        value={password}
                        onChange={(event) => onPasswordChange(event.target.value)}
                    />
                </label>

                <button className="btn btn-primary min-w-40" onClick={onUpload} disabled={!canUpload} type="button">
                    {uploading ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" />}
                    {uploading ? "Feltoltes..." : "Feltoltes"}
                </button>
            </div>
        </div>
    );
}
