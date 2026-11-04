interface UploadHeaderProps {
    type: string;
}

export function UploadHeader({ type }: UploadHeaderProps) {
    return (
        <div className="flex flex-col gap-2 border-b border-base-300 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-normal">Video feltoltes</h1>
                    <p className="mt-1 text-sm text-base-content/60">
                        Fajl, metadata es backend job egy helyen.
                    </p>
                </div>

                <div className="stats stats-horizontal border border-base-300 bg-base-200 shadow-none">
                    <div className="stat px-4 py-2">
                        <div className="stat-title text-xs">Cel</div>
                        <div className="stat-value text-sm">SFTP inbox</div>
                    </div>
                    <div className="stat px-4 py-2">
                        <div className="stat-title text-xs">Tipus</div>
                        <div className="stat-value text-sm">{type}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
