import { useEffect, useRef, useState } from "react";
import { Route, Routes } from "react-router-dom";

import { AuthProvider } from "./AuthProvider";
import AuthPage from "../features/auth/AuthPage";
import LandingPage from "../features/landing/LandingPage";
import Dashboard from "../features/vault/Dashboard";
import SharedDownload from "../features/vault/SharedDownload";
import GuestRoute from "../shared/components/GuestRoute";
import ProtectedRoute from "../shared/components/ProtectedRoute";

export default function App() {
  const [notice, setNotice] = useState(null);
  const noticeTimer = useRef(null);

  function notify(message, type = "success") {
    setNotice({ message, type });
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 3500);
  }

  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <GuestRoute>
              <AuthPage mode="login" />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <AuthPage mode="register" />
            </GuestRoute>
          }
        />
        <Route
          path="/vault"
          element={
            <ProtectedRoute>
              <Dashboard notify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/share/:fileId"
          element={
            <ProtectedRoute>
              <SharedDownload />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<LandingPage />} />
      </Routes>
      {notice && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-lg ${
            notice.type === "error"
              ? "border-[#6b2925] bg-surface text-[#ffb4a8]"
              : "border-border bg-surface text-cobalt-dark"
          }`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          <span className="h-2 w-2 rounded-full bg-current opacity-70" />
          {notice.message}
        </div>
      )}
    </AuthProvider>
  );
}
