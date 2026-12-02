import { FileText, Plus } from "lucide-react";

export default function EmptyFileList({ query, onChooseFile, uploadDisabled }) {
  return (
    <div className="grid min-h-[190px] place-content-center justify-items-center text-center">
      <span className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-surface text-cobalt">
        <FileText size={21} />
      </span>
      <p className="mt-3 text-xs font-semibold text-ink">
        {query ? "No files match that search" : "Your vault is ready for its first file"}
      </p>
      <p className="mt-1 max-w-[300px] text-[11px] text-muted">
        {query ? "Try another name or clear the search." : "Choose a file or drop one above to get started."}
      </p>
      {!query && (
        <button
          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-cobalt disabled:cursor-wait disabled:opacity-60"
          onClick={onChooseFile}
          disabled={uploadDisabled}
          type="button"
        >
          Choose a file <Plus size={13} />
        </button>
      )}
    </div>
  );
}
