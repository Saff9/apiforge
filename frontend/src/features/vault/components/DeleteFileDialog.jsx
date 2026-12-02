import { useEffect, useRef } from "react";
import { LoaderCircle, Trash2, X } from "lucide-react";

export default function DeleteFileDialog({ file, deleting, onCancel, onConfirm }) {
  const cancelButton = useRef(null);

  useEffect(() => {
    if (!file) return undefined;

    cancelButton.current?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape" && !deleting) onCancel();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [file, deleting, onCancel]);

  if (!file) return null;

  function dismissFromBackdrop(event) {
    if (event.target === event.currentTarget && !deleting) onCancel();
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={dismissFromBackdrop}
    >
      <section
        className="animate-rise-in w-full max-w-[420px] rounded-2xl border border-border bg-surface p-6 shadow-[0_24px_80px_#00000099] sm:p-7"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#3a1c18] text-[#ff8c80]">
            <Trash2 size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="delete-dialog-title" className="text-base font-semibold text-ink">
              Delete this file?
            </h2>
            <p id="delete-dialog-description" className="mt-1 break-words text-xs leading-5 text-muted">
              <span className="font-semibold text-ink">{file.original_filename}</span> will be permanently deleted. Anyone with its share link will no longer be able to access it.
            </p>
          </div>
          <button
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-surface-raised hover:text-ink disabled:opacity-50"
            onClick={onCancel}
            aria-label="Close delete confirmation"
            disabled={deleting}
            type="button"
          >
            <X size={16} />
          </button>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelButton}
            className="h-10 rounded-lg border border-border px-4 text-xs font-semibold text-muted transition hover:bg-surface-raised hover:text-ink disabled:cursor-wait disabled:opacity-50"
            onClick={onCancel}
            disabled={deleting}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#a63830] px-4 text-xs font-semibold text-white transition hover:bg-[#bd443a] disabled:cursor-wait disabled:opacity-70"
            onClick={onConfirm}
            disabled={deleting}
            type="button"
          >
            {deleting
              ? <><LoaderCircle className="animate-spin-slow" size={14} /> Deleting…</>
              : <><Trash2 size={14} /> Delete file</>}
          </button>
        </div>
      </section>
    </div>
  );
}
