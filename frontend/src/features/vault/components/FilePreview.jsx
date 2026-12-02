import { useEffect, useRef, useState } from "react";
import {
  File as FileIcon,
  FileArchive,
  FileImage,
  FileText,
  LoaderCircle,
} from "lucide-react";

import { fetchFilePreview } from "../../../shared/api/client";

function FileTypeIcon({ contentType = "" }) {
  if (contentType.startsWith("image/")) return <FileImage size={19} />;
  if (contentType.includes("zip") || contentType.includes("compressed")) return <FileArchive size={19} />;
  if (contentType.includes("text") || contentType.includes("pdf")) return <FileText size={19} />;
  return <FileIcon size={19} />;
}

export default function FilePreview({ file }) {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const previewUrl = useRef(null);
  const isImage = file.content_type?.startsWith("image/");
  const isVideo = file.content_type?.startsWith("video/");
  const isMedia = isImage || isVideo;

  useEffect(() => {
    if (!isMedia) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    fetchFilePreview(file.file_id)
      .then((result) => {
        if (active) {
          previewUrl.current = result.url;
          setPreview(result);
        } else {
          URL.revokeObjectURL(result.url);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (previewUrl.current) {
        URL.revokeObjectURL(previewUrl.current);
        previewUrl.current = null;
      }
    };
  }, [file.file_id, isMedia]);

  if (!isMedia || (!loading && !preview?.url)) {
    return (
      <span className="grid h-full w-full place-items-center text-cobalt">
        <FileTypeIcon contentType={file.content_type} />
      </span>
    );
  }

  if (loading) {
    return <LoaderCircle className="animate-spin-slow text-cobalt" size={16} />;
  }

  if (isImage) {
    return <img className="h-full w-full object-cover" src={preview.url} alt={file.original_filename} />;
  }

  return <video className="h-full w-full object-cover" src={preview.url} muted preload="metadata" />;
}
