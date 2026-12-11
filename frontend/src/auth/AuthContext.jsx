import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setAuthToken } from "../lib/api";

const STORAGE_KEY = "ticketbox.token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setAuthToken(token);

    async function restoreSession() {
      if (!token) {
        setUser(null);
        setReady(true);
        return;
      }
      try {
        const currentUser = await api.me();
        if (!cancelled) setUser(currentUser);
      } catch {
        // The stored token is stale or was revoked: drop it.
        localStorage.removeItem(STORAGE_KEY);
        if (!cancelled) {
          setAuthToken(null);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const signIn = useCallback((session) => {
    localStorage.setItem(STORAGE_KEY, session.access_token);
    setAuthToken(session.access_token);
    setToken(session.access_token);
    setUser(session.user);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuthToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, ready, isAdmin: user?.role === "admin", signIn, signOut }),
    [user, token, ready, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
