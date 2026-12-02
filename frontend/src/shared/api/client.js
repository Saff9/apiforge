import axios from "axios";

const apiBaseUrl = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/$/, "");

export const SESSION_EXPIRED_EVENT = "apiforge:session-expired";
export const api = axios.create({ baseURL: apiBaseUrl, withCredentials: true });

const ACCESS_TOKEN_KEY = "apiforge_access_token";
let refreshRequest = null;
let accessToken = typeof window !== "undefined" ? sessionStorage.getItem(ACCESS_TOKEN_KEY) : null;

function isLocalhost(hostname) {
  const normalizedHost = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return normalizedHost === "localhost" || normalizedHost.startsWith("127.") || normalizedHost === "::1";
}

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const requestUrl = new URL(
      config.url || "",
      new URL(config.baseURL || apiBaseUrl, window.location.origin),
    );
    const pageIsSecure = window.location.protocol === "https:" || isLocalhost(window.location.hostname);
    const apiIsSecure = requestUrl.protocol === "https:" || isLocalhost(requestUrl.hostname);

    if (!pageIsSecure || !apiIsSecure) {
      return Promise.reject(new Error("HTTPS is required to use APIForge."));
    }
  }

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    if (
      error.response?.status !== 401 ||
      !config ||
      config._retry ||
      !accessToken ||
      ["/users/login", "/users/refresh", "/users/logout"].some((path) =>
        config.url?.endsWith(path),
      )
    ) {
      return Promise.reject(error);
    }

    config._retry = true;
    if (!refreshRequest) {
      refreshRequest = axios
        .post(`${apiBaseUrl}/users/refresh`, null, { withCredentials: true })
        .then(({ data }) => {
          saveAccessToken(data.access_token);
          return data.access_token;
        })
        .catch(() => {
          clearAccessToken();
          window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
          return null;
        })
        .finally(() => {
          refreshRequest = null;
        });
    }

    const accessToken = await refreshRequest;
    if (!accessToken) {
      return Promise.reject(error);
    }

    config.headers.Authorization = `Bearer ${accessToken}`;
    return api(config);
  },
);

export function getAccessToken() {
  return accessToken;
}

export function saveAccessToken(token) {
  accessToken = token;
  if (typeof window !== "undefined") {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
  }
}

export function clearAccessToken() {
  accessToken = null;
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  }
}

export function clearLegacyTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

export async function fetchCurrentUser() {
  const { data } = await api.get("/users/me");
  return data;
}

export async function fetchFiles() {
  const { data } = await api.get("/files/my");
  return data;
}

export async function fetchUploadConfig() {
  const { data } = await api.get("/files/config");
  if (!Number.isSafeInteger(data.max_file_size) || data.max_file_size <= 0) {
    throw new Error("The API returned an invalid upload size limit.");
  }
  return data.max_file_size;
}

export async function uploadFile(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await api.post("/files/upload", formData, {
    onUploadProgress: (event) => {
      if (event.total) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    },
  });
  return data;
}

export async function deleteFile(fileId) {
  await api.delete(`/files/${fileId}`);
}

export async function downloadFile(fileId, filename) {
  const { data, headers } = await api.get(`/files/${fileId}`, {
    responseType: "blob",
  });
  const disposition = headers["content-disposition"];
  const responseFilename = disposition?.match(/filename="?([^";]+)"?/)?.[1];
  const blobUrl = URL.createObjectURL(data);
  const link = document.createElement("a");

  link.href = blobUrl;
  link.download = filename || responseFilename || "download";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export async function fetchFilePreview(fileId) {
  const { data, headers } = await api.get(`/files/${fileId}`, {
    responseType: "blob",
  });
  const disposition = headers["content-disposition"];
  const filename = disposition?.match(/filename="?([^";]+)"?/)?.[1];
  return {
    url: URL.createObjectURL(data),
    filename: filename || "download",
    contentType: data.type || headers["content-type"] || "",
  };
}

export function getErrorMessage(error, fallback) {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") {
      return detail;
    }
    if (Array.isArray(detail)) {
      return detail
        .map((item) => item?.msg)
        .filter(Boolean)
        .join(", ");
    }
    if (!error.response) {
      return "Could not reach the API. Check that the backend is running.";
    }
  }
  return fallback;
}
