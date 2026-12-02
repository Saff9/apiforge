import { RefreshCw, Search, X } from "lucide-react";

export default function FileToolbar({ count, query, onQueryChange, loading, onRefresh }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold tracking-tight">Your files</h2>
          <span className="rounded-md bg-cobalt-pale px-1.5 py-0.5 text-[9px] font-semibold text-cobalt">
            {count}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-muted">Everything you’ve shared, all in one place.</p>
      </div>
      <div className="flex gap-2">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-muted focus-within:border-cobalt/50 sm:w-[240px] sm:flex-none">
          <Search size={15} />
          <input
            className="w-full min-w-0 border-0 bg-transparent text-xs text-ink outline-none placeholder:text-muted"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Find a file…"
            aria-label="Search files"
          />
          {query && (
            <button
              className="shrink-0"
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </label>
        <button
          className="grid h-10 w-10 place-items-center rounded-lg border border-border bg-surface text-muted transition hover:text-cobalt"
          onClick={onRefresh}
          title="Refresh files"
          aria-label="Refresh files"
          type="button"
        >
          <RefreshCw size={14} className={loading ? "animate-spin-slow" : ""} />
        </button>
      </div>
    </div>
  );
}
