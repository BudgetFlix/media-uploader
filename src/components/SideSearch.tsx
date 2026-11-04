import { useState } from "react";
import { CheckCircle2, ImageOff, Loader2, Search } from "lucide-react";
import { MetadataResult } from "@/dto/MetadataResult";
import { useApi } from "@/utils/api";

interface MetadataSearchProps {
    onSelect(metadata: MetadataResult): void;
    selectedId?: number | null;
}

export default function MetadataSearch({ onSelect, selectedId }: MetadataSearchProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<MetadataResult[]>([]);
    const [searched, setSearched] = useState(false);

    const { execute, loading, error } = useApi();

    const search = async () => {
        if (!query.trim()) return;

        setSearched(true);

        try {
            const data = await execute<MetadataResult[]>(
                `/api/metadata/client?query=${encodeURIComponent(query.trim())}`
            );

            setResults(data);
        } catch {
            setResults([]);
        }
    };

    return (
        <div className="rounded-md border border-base-300 bg-base-100 p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-semibold">Metadata kereso</h2>
                    <p className="text-sm text-base-content/60">Cim alapjan poster es tipus valasztas.</p>
                </div>
                <div className="badge badge-ghost">{results.length}</div>
            </div>

            <div className="join w-full">
                <input
                    className="input input-bordered join-item w-full"
                    placeholder="Film vagy sorozat cime"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            search();
                        }
                    }}
                />

                <button className="btn btn-primary join-item" onClick={search} disabled={loading} type="button">
                    {loading ? <Loader2 className="size-5 animate-spin" /> : <Search className="size-5" />}
                </button>
            </div>

            {error && <div className="alert alert-error mt-4 text-sm">{error}</div>}

            <div className="mt-4 max-h-[32rem] space-y-2 overflow-y-auto pr-1">
                {results.map((item) => {
                    const selected = selectedId === item.id;

                    return (
                        <button
                            key={item.id}
                            onClick={() => onSelect(item)}
                            className={`flex w-full gap-3 rounded-md border p-2 text-left transition hover:border-primary hover:bg-base-200 ${
                                selected ? "border-primary bg-primary/10" : "border-base-300 bg-base-100"
                            }`}
                            type="button"
                        >
                            {item.posterPath ? (
                                <img
                                    src={item.posterPath}
                                    alt={item.title}
                                    className="h-24 w-16 shrink-0 rounded object-cover"
                                />
                            ) : (
                                <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded bg-base-200">
                                    <ImageOff className="size-5 text-base-content/40" />
                                </div>
                            )}

                            <div className="min-w-0 flex-1 py-1">
                                <div className="flex items-start justify-between gap-2">
                                    <span className="line-clamp-2 font-semibold">{item.title}</span>
                                    {selected && <CheckCircle2 className="size-5 shrink-0 text-primary" />}
                                </div>
                                <div className="mt-2 badge badge-outline badge-sm">{item.mediaType.toUpperCase()}</div>
                            </div>
                        </button>
                    );
                })}

                {searched && !loading && !error && results.length === 0 && (
                    <div className="rounded-md border border-dashed border-base-300 p-6 text-center text-sm text-base-content/60">
                        Nincs talalat erre a keresesre.
                    </div>
                )}
            </div>
        </div>
    );
}
