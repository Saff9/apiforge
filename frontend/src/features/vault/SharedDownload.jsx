import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDownToLine, LoaderCircle, ShieldCheck } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { downloadFile, fetchFilePreview } from "../../shared/api/client";
import Brand from "../../shared/components/Brand";

export default function SharedDownload() {
  const { fileId } = useParams();
  const [status, setStatus] = useState("loading");
  const [preview, setPreview] = useState(null);
  const [filename, setFilename] = useState("");
  const startedFor = useRef(null);
  const previewUrl = useRef(null);

  const loadPreview = useCallback(async () => {
    if (!fileId) return;
    setStatus("loading");
    try {
      const result = await fetchFilePreview(fileId);
      previewUrl.current = result.url;
      setPreview(result);
      setFilename(result.filename);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [fileId]);

  useEffect(() => {
    if (!fileId || startedFor.current === fileId) return;
    startedFor.current = fileId;
    void loadPreview();
  }, [fileId, loadPreview]);

  useEffect(() => () => {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
  }, []);

  const startDownload = useCallback(async () => {
    if (!fileId) return;
    try {
      await downloadFile(fileId, filename);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [fileId, filename]);

  return (
    <main className="flex min-h-screen flex-col bg-paper px-5 text-ink">
      <header className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between">
        <Brand />
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted"><ShieldCheck size={14} className="text-cobalt" /> Secure download</span>
      </header>
      <section className="mx-auto my-auto w-full max-w-[410px] rounded-2xl border border-border bg-surface p-7 text-center shadow-[0_18px_50px_#00000040] sm:p-9">
        {status === "ready" && preview?.contentType?.startsWith("image/") ? (
          <img className="mx-auto max-h-64 w-full rounded-xl object-contain bg-paper" src={preview.url} alt={filename} />
        ) : status === "ready" && preview?.contentType?.startsWith("video/") ? (
          <video className="mx-auto max-h-64 w-full rounded-xl bg-black" src={preview.url} controls preload="metadata">
            Your browser does not support video preview.
          </video>
        ) : (
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-cobalt-pale text-cobalt">
            {status === "loading" ? <LoaderCircle className="animate-spin-slow" size={21} /> : <ArrowDownToLine size={21} />}
          </span>
        )}
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[.15em] text-cobalt">Shared file</p>
        <h1 className="mt-2 text-[22px] font-semibold leading-tight tracking-[-.03em]">
          {status === "loading" ? "Preparing your preview" : status === "ready" ? filename : "This link isn’t available"}
        </h1>
        <p className="mt-2 text-xs leading-6 text-muted">
          {status === "loading"
            ? "Checking the link and retrieving the file securely."
            : status === "ready"
              ? "Preview the file below, or download it to your device."
              : "The file may have expired, or the link may no longer be valid."}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          {status === "ready" && (
            <button
              className="h-11 rounded-lg bg-cobalt text-xs font-semibold text-[#111111] transition hover:bg-cobalt-dark"
              onClick={() => void startDownload()}
              type="button"
            >
              Download file
            </button>
          )}
          {status === "error" && (
            <button
              className="h-11 rounded-lg bg-cobalt text-xs font-semibold text-[#111111] transition hover:bg-cobalt-dark"
              onClick={() => void loadPreview()}
              type="button"
            >
              Try again
            </button>
          )}
          <Link className="rounded-lg border border-border py-2.5 text-xs font-medium text-muted transition hover:bg-paper" to="/vault">
            Open your vault
          </Link>
        </div>
      </section>
      <footer className="mx-auto flex h-14 w-full max-w-7xl items-center justify-center text-[10px] text-muted">APIForge · Downloads expire after one hour.</footer>
    </main>
  );
}
