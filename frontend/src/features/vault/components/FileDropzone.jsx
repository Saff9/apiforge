import { useState } from "react";
import { ArrowUpFromLine } from "lucide-react";

export default function FileDropzone({ fileInputRef, onUpload, uploadDisabled, limitLabel }) {
  const [dragging, setDragging] = useState(false);

  return (
    <div
      className={`mt-4 flex min-h-[62px] items-center gap-3 rounded-xl border border-dashed px-3.5 py-3 transition ${dragging ? "border-cobalt bg-cobalt-pale" : "border-border bg-surface/60"}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        onUpload(event.dataTransfer.files[0]);
      }}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cobalt-pale text-cobalt">
        <ArrowUpFromLine size={17} />
      </span>
      <span className="text-[11px] font-medium text-ink">
        Drop a file here <span className="font-normal text-muted">or</span>{" "}
        <button
          className="font-semibold text-cobalt underline underline-offset-2 disabled:cursor-wait disabled:opacity-60"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadDisabled}
          type="button"
        >
          browse your device
        </button>
      </span>
      <span className="ml-auto whitespace-nowrap text-[9px] font-bold tracking-[.12em] text-muted">
        {limitLabel}
      </span>
    </div>
  );
}
