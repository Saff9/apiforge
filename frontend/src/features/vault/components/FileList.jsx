import { LoaderCircle } from "lucide-react";

import FileCard from "./FileCard";
import FileDropzone from "./FileDropzone";
import EmptyFileList from "./EmptyFileList";
import FileToolbar from "./FileToolbar";

export default function FileList({
  files,
  query,
  onQueryChange,
  loading,
  loadError,
  onRefresh,
  onShare,
  onDownload,
  onDelete,
  onChooseFile,
  uploadDisabled,
  fileInputRef,
  onUpload,
  limitLabel,
}) {
  const normalizedQuery = query.trim().toLowerCase();
  const visibleFiles = normalizedQuery
    ? files.filter((file) => file.original_filename.toLowerCase().includes(normalizedQuery))
    : files;

  return (
    <section className="mt-9" id="my-files">
      <FileToolbar
        count={files.length}
        query={query}
        onQueryChange={onQueryChange}
        loading={loading}
        onRefresh={onRefresh}
      />
      <FileDropzone
        fileInputRef={fileInputRef}
        onUpload={onUpload}
        uploadDisabled={uploadDisabled}
        limitLabel={limitLabel}
      />
      {loadError && (
        <div
          className="mt-3 flex items-center justify-between gap-4 rounded-lg bg-[#3a1c18] px-3 py-2.5 text-[11px] text-[#ffb4a8]"
          role="alert"
        >
          {loadError}
          <button className="shrink-0 underline underline-offset-2" onClick={onRefresh} type="button">
            Try again
          </button>
        </div>
      )}
      {loading && files.length === 0 ? (
        <div className="flex min-h-[170px] items-center justify-center gap-2 text-xs text-muted">
          <LoaderCircle size={17} className="animate-spin-slow" /> Opening your vault…
        </div>
      ) : visibleFiles.length ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleFiles.map((file) => (
            <FileCard
              key={file.file_id}
              file={file}
              onShare={onShare}
              onDownload={onDownload}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <EmptyFileList query={query} onChooseFile={onChooseFile} uploadDisabled={uploadDisabled} />
      )}
    </section>
  );
}
