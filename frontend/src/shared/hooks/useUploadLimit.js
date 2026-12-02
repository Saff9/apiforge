import { useEffect, useState } from "react";

import { fetchUploadConfig, getErrorMessage } from "../api/client";

export default function useUploadLimit() {
  const [uploadLimit, setUploadLimit] = useState({
    maxFileSize: null,
    isLoading: true,
    error: "",
  });

  useEffect(() => {
    let active = true;

    fetchUploadConfig()
      .then((maxFileSize) => {
        if (active) {
          setUploadLimit({ maxFileSize, isLoading: false, error: "" });
        }
      })
      .catch((error) => {
        if (active) {
          setUploadLimit({
            maxFileSize: null,
            isLoading: false,
            error: getErrorMessage(error, "The upload size limit couldn't be loaded."),
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return uploadLimit;
}
