import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import { useAuth } from "../../app/AuthProvider";
import {
  deleteFile,
  downloadFile,
  fetchFiles,
  getErrorMessage,
  uploadFile,
} from "../../shared/api/client";
import { formatBytes, formatExpiry } from "../../shared/lib/format";
import useUploadLimit from "../../shared/hooks/useUploadLimit";
import DeleteFileDialog from "./components/DeleteFileDialog";
import FileList from "./components/FileList";
import VaultHeader from "./components/VaultHeader";
import VaultSummary from "./components/VaultSummary";
import VaultUploadSection from "./components/VaultUploadSection";

export default function Dashboard({ notify }) {
  const { user, logout } = useAuth();
  const {
    maxFileSize,
    isLoading: isUploadLimitLoading,
    error: uploadLimitError,
  } = useUploadLimit();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState(null);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const fileInput = useRef(null);
  const uploadLimitLabel = maxFileSize === null ? "" : formatBytes(maxFileSize);
  const uploadDisabled = isUploadLimitLoading || maxFileSize === null || uploading;
  const isDeletingSelectedFile = fileToDelete?.file_id === deletingFileId;
  const dropzoneLimitLabel = isUploadLimitLoading
    ? "LOADING LIMIT"
    : maxFileSize === null
      ? "LIMIT UNAVAILABLE"
      : `MAX ${uploadLimitLabel.toUpperCase()}`;

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setFiles(await fetchFiles());
    } catch (error) {
      setLoadError(getErrorMessage(error, "Your files couldn't be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFiles();
  }, [loadFiles]);

  const chooseFile = () => fileInput.current?.click();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      notify(getErrorMessage(error, "Could not sign out. Please try again."), "error");
    }
  }

  async function handleUpload(file) {
    if (!file) return;
    if (maxFileSize === null) {
      setNotice({
        message: uploadLimitError || "The upload size limit is still loading. Please try again.",
        type: "error",
      });
      if (fileInput.current) fileInput.current.value = "";
      return;
    }

    if (file.size > maxFileSize) {
      if (fileInput.current) fileInput.current.value = "";
      setNotice({
        message: `That file is too large. The maximum size is ${uploadLimitLabel}.`,
        type: "error",
      });
      return;
    }

    setUploading(true);
    setProgress(0);
    setNotice(null);
    try {
      await uploadFile(file, setProgress);
      await loadFiles();
      setNotice({ message: `${file.name} is encrypted and ready.`, type: "success" });
    } catch (error) {
      setNotice({
        message: getErrorMessage(error, "Your file couldn't be uploaded."),
        type: "error",
      });
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function handleDownload(file) {
    try {
      await downloadFile(file.file_id, file.original_filename);
      notify("Your secure download is ready.");
    } catch (error) {
      notify(getErrorMessage(error, "This file is unavailable or has expired."), "error");
      await loadFiles();
    }
  }

  async function confirmDeleteFile() {
    if (!fileToDelete || isDeletingSelectedFile) return;

    setDeletingFileId(fileToDelete.file_id);
    try {
      await deleteFile(fileToDelete.file_id);
      setFiles((currentFiles) =>
        currentFiles.filter((file) => file.file_id !== fileToDelete.file_id),
      );
      setFileToDelete(null);
      notify("File deleted.");
    } catch (error) {
      notify(getErrorMessage(error, "Your file couldn't be deleted."), "error");
    } finally {
      setDeletingFileId(null);
    }
  }

  async function copyShareLink(file) {
    const shareUrl = `${window.location.origin}/share/${encodeURIComponent(file.file_id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify("Private download link copied.");
    } catch {
      notify("Clipboard access is unavailable in this browser.", "error");
    }
  }

  const closeDeleteDialog = useCallback(() => {
    if (!isDeletingSelectedFile) setFileToDelete(null);
  }, [isDeletingSelectedFile]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <VaultHeader user={user} onLogout={handleLogout} />
      <main className="mx-auto max-w-7xl px-5 pb-10 pt-8 sm:px-8 sm:pt-10" id="overview">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-cobalt">Your file vault</p>
            <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-[-.04em] sm:text-[38px]">
              A little more <span className="text-coral">peace of mind.</span>
            </h1>
            <p className="mt-2 text-[13px] leading-6 text-muted">
              Keep the important things safe. Share them only when you’re ready.
            </p>
          </div>
          <button
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-lg bg-cobalt px-4 text-xs font-semibold text-[#111111] transition hover:bg-cobalt-dark disabled:cursor-wait disabled:opacity-60 sm:self-auto"
            onClick={chooseFile}
            disabled={uploadDisabled}
            type="button"
          >
            <Plus size={16} /> Upload a file
          </button>
        </div>

        <VaultUploadSection
          fileInputRef={fileInput}
          onChooseFile={chooseFile}
          onUpload={handleUpload}
          uploadDisabled={uploadDisabled}
          uploadLimitLabel={uploadLimitLabel}
          isUploadLimitLoading={isUploadLimitLoading}
          uploadLimitError={uploadLimitError}
          uploading={uploading}
          progress={progress}
          notice={notice}
        />

        <VaultSummary files={files} />

        <FileList
          files={files}
          query={query}
          onQueryChange={setQuery}
          loading={loading}
          loadError={loadError}
          onRefresh={loadFiles}
          onShare={copyShareLink}
          onDownload={handleDownload}
          onDelete={setFileToDelete}
          onChooseFile={chooseFile}
          uploadDisabled={uploadDisabled}
          fileInputRef={fileInput}
          onUpload={handleUpload}
          limitLabel={dropzoneLimitLabel}
        />

        <footer className="mt-8 flex flex-col gap-2 border-t border-border pt-4 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-cobalt" /> Your privacy is built in.
          </span>
          <span>
            {maxFileSize === null
              ? uploadLimitError
                ? "Upload size limit unavailable"
                : "Upload size limit is loading"
              : `Files up to ${uploadLimitLabel}`}
            <span className="px-1">·</span> Download access expires after one hour
          </span>
        </footer>
      </main>

      <DeleteFileDialog
        file={fileToDelete}
        deleting={isDeletingSelectedFile}
        onCancel={closeDeleteDialog}
        onConfirm={confirmDeleteFile}
      />
    </div>
  );
}
