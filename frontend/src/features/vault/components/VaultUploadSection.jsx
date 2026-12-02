import { ArrowDownToLine, FileText, ShieldCheck, Upload } from "lucide-react";

export default function VaultUploadSection({
  fileInputRef,
  onChooseFile,
  onUpload,
  uploadDisabled,
  uploadLimitLabel,
  isUploadLimitLoading,
  uploadLimitError,
  uploading,
  progress,
  notice,
}) {
  return (
    <>
      <section
        className="relative mt-7 overflow-hidden rounded-2xl bg-surface px-6 py-7 text-ink sm:px-9 sm:py-9"
        aria-label="Secure upload"
      >
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10 sm:right-16 sm:top-[-105px] sm:h-[360px] sm:w-[360px]" />
        <div className="absolute -right-2 top-10 hidden h-40 w-40 rounded-full border border-white/10 sm:block" />
        <div className="relative max-w-[500px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[.14em] text-white/75">
            <ShieldCheck size={12} /> Private file sharing
          </span>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-[-.035em] sm:text-[39px]">
            Send it. Then let it go.
          </h2>
          <p className="mt-2 max-w-[430px] text-xs leading-6 text-[#c5c6d1]">
            Your files are encrypted before storage. Download access ends automatically after one hour.
          </p>
          <button
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-coral px-4 text-xs font-semibold text-[#111111] transition hover:brightness-95 disabled:cursor-wait disabled:opacity-60"
            onClick={onChooseFile}
            disabled={uploadDisabled}
            type="button"
          >
            <Upload size={15} /> Choose a file <ArrowDownToLine size={14} className="-rotate-45" />
          </button>
          <p className="mt-3 text-[11px] text-white/65">
            {isUploadLimitLoading
              ? "Checking file size limit…"
              : uploadLimitError
                ? "File size limit unavailable"
                : `Up to ${uploadLimitLabel}`}
            <span className="px-1">·</span> One-hour expiry
          </p>
        </div>
        <div className="absolute bottom-8 right-20 hidden -rotate-3 rounded-xl border border-border bg-surface-raised p-4 text-cobalt shadow-xl sm:block">
          <FileText size={42} strokeWidth={1.4} />
          <span className="mt-2 block h-1 w-8 rounded bg-[#d4d4d4]" />
          <span className="mt-1 block h-1 w-6 rounded bg-[#e5e5e5]" />
        </div>
      </section>

      <input
        ref={fileInputRef}
        className="hidden"
        type="file"
        aria-label="Choose a file to upload"
        disabled={uploadDisabled}
        onChange={(event) => onUpload(event.target.files?.[0])}
      />

      {uploadLimitError && (
        <p className="mt-3 rounded-lg bg-[#3a1c18] px-3 py-2.5 text-[11px] text-[#ffb4a8]" role="alert">
          Upload limit unavailable: {uploadLimitError}
        </p>
      )}

      {uploading && (
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3" role="status">
          <Upload size={17} className="shrink-0 text-cobalt" />
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-3 text-[11px]">
              <span className="font-semibold text-ink">Encrypting and uploading</span>
              <span className="text-muted">{progress}%</span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#363636]">
              <div className="h-full rounded-full bg-cobalt transition-[width]" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div
          className={`mt-3 rounded-lg px-3 py-2.5 text-[11px] ${notice.type === "error" ? "bg-[#3a1c18] text-[#ffb4a8]" : "bg-[#1f3224] text-[#a8d7b2]"}`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          {notice.message}
        </div>
      )}
    </>
  );
}
