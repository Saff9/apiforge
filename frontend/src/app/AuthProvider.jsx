import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import {
  api,
  clearAccessToken,
  clearLegacyTokens,
  fetchCurrentUser,
  getAccessToken,
  saveAccessToken,
  SESSION_EXPIRED_EVENT,
} from "../shared/api/client";
import LoadingScreen from "../shared/components/LoadingScreen";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const handleSessionExpired = () => setUser(null);

    clearLegacyTokens();
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    const restoreSession = async () => {
      try {
        const { data } = await api.post("/users/refresh");
        saveAccessToken(data.access_token);
        const currentUser = await fetchCurrentUser();
        if (active) setUser(currentUser);
      } catch {
        if (!getAccessToken()) {
          clearAccessToken();
          if (active) setUser(null);
          return;
        }
        try {
          const currentUser = await fetchCurrentUser();
          if (active) setUser(currentUser);
        } catch {
          clearAccessToken();
          if (active) setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post("/users/login", { email, password });
    saveAccessToken(data.access_token);
    const nextUser = data.user;
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    await api.post("/users/logout");
    clearAccessToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
