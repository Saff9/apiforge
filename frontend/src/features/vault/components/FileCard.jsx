import { ArrowDownToLine, Clock3, Share2, Trash2 } from "lucide-react";

import { formatBytes, formatExpiry } from "../../../shared/lib/format";
import FilePreview from "./FilePreview";

export default function FileCard({ file, onShare, onDownload, onDelete }) {
  return (
    <article className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface">
      <div className="grid aspect-video w-full place-items-center overflow-hidden border-b border-border bg-field text-cobalt">
        <FilePreview file={file} />
      </div>
      <div className="p-3.5">
        <p className="truncate text-xs font-semibold text-ink" title={file.original_filename}>
          {file.original_filename}
        </p>
        <p className="mt-1 truncate text-[10px] text-muted">
          {formatBytes(file.file_size)} <span className="px-1">·</span> {file.content_type || "Unknown type"}
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-muted">
          <Clock3 size={12} /> {formatExpiry(file.expires_at)}
        </p>
        <div className="mt-3 flex items-center gap-2">
          <button
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border px-2.5 text-[10px] font-semibold text-muted transition hover:border-cobalt/50 hover:text-cobalt"
            onClick={() => onShare(file)}
            title="Copy login-protected share link"
            aria-label={`Share ${file.original_filename}`}
            type="button"
          >
            <Share2 size={14} /> Share
          </button>
          <button
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-raised px-3 text-[10px] font-semibold text-ink transition hover:border-cobalt/50 hover:text-cobalt"
            onClick={() => onDownload(file)}
            type="button"
          >
            <ArrowDownToLine size={14} /> Download
          </button>
          <button
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border text-muted transition hover:border-[#9b4740] hover:text-[#ff8c80]"
            onClick={() => onDelete(file)}
            title={`Delete ${file.original_filename}`}
            aria-label={`Delete ${file.original_filename}`}
            type="button"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
