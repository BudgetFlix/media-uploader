import { FormEvent, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Film,
  Loader2,
  Search,
} from "lucide-react";
import { MetadataResult } from "@/dto/MetadataResult";
import { useApi } from "@/utils/api";
import { Panel, PanelHeader } from "@/components/ui/Panel";
import { PosterImage } from "@/components/ui/PosterImage";
import { EmptyState } from "@/components/ui/EmptyState";

interface MetadataSearchProps {
  onSelect(metadata: MetadataResult): void;
  selectedId?: number | null;
}

export default function MetadataSearch({
  onSelect,
  selectedId,
}: MetadataSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MetadataResult[]>([]);
  const [searched, setSearched] = useState(false);

  const { execute, loading, error } = useApi();

  const search = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setSearched(true);

    try {
      const data = await execute<MetadataResult[]>(
        `/api/metadata/client?query=${encodeURIComponent(trimmed)}`,
      );

      setResults(Array.isArray(data) ? data : []);
    } catch {
      setResults([]);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void search();
  };

  const showCount = searched && !loading && !error;

  return (
    <Panel>
      <PanelHeader
        icon={Film}
        title="Metadata search"
        description="Find a title to attach its poster and background."
        actions={
          showCount ? (
            <span className="rounded-full border border-base-300 bg-base-200 px-2 py-0.5 text-xs font-medium text-base-content/60">
              {results.length} result{results.length === 1 ? "" : "s"}
            </span>
          ) : undefined
        }
      />

      <div className="p-5">
        <form onSubmit={handleSubmit} className="join flex w-full">
          <label htmlFor="metadata-query" className="sr-only">
            Movie or series title
          </label>
          <input
            id="metadata-query"
            className="input input-bordered join-item w-full"
            placeholder="Movie or series title"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            className="btn btn-primary join-item"
            type="submit"
            disabled={loading || !query.trim()}
            aria-label="Search metadata"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="size-4" aria-hidden="true" />
            )}
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-md border border-error/25 bg-error/5 px-3 py-2.5 text-sm text-error"
          >
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div
            className="mt-4 space-y-2"
            aria-busy="true"
            aria-label="Searching metadata"
          >
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="flex animate-pulse gap-3 rounded-md border border-base-300 p-2"
              >
                <div className="h-24 w-16 shrink-0 rounded bg-base-200" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 w-3/4 rounded bg-base-200" />
                  <div className="h-5 w-16 rounded-full bg-base-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="mt-4 max-h-[32rem] space-y-2 overflow-y-auto pr-1">
            {results.map((item) => {
              const selected = selectedId === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onSelect(item)}
                  className={`flex w-full gap-3 rounded-md border p-2 text-left transition-colors ${
                    selected
                      ? "border-primary/40 bg-primary/5"
                      : "border-base-300 bg-base-100 hover:border-base-300 hover:bg-base-200"
                  }`}
                  type="button"
                  aria-pressed={selected}
                >
                  <PosterImage
                    src={item.posterPath}
                    alt={item.title}
                    className="h-24 w-16 shrink-0 rounded border border-base-300"
                  />

                  <div className="min-w-0 flex-1 py-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="line-clamp-2 text-sm font-medium text-base-content">
                        {item.title}
                      </span>
                      {selected && (
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <span className="mt-2 inline-flex items-center rounded-full border border-base-300 bg-base-200 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-base-content/60">
                      {(item.mediaType || "unknown").toUpperCase()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {!loading && !error && searched && results.length === 0 && (
          <div className="mt-4 rounded-md border border-dashed border-base-300">
            <EmptyState
              icon={Search}
              title="No matches found"
              description="Try a different title."
            />
          </div>
        )}

        {!loading && !error && !searched && results.length === 0 && (
          <div className="mt-4 rounded-md border border-dashed border-base-300">
            <EmptyState
              icon={Search}
              title="Search metadata"
              description="Enter a movie or series title to select a poster and background."
            />
          </div>
        )}
      </div>
    </Panel>
  );
}
