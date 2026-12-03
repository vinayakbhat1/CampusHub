import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import API from "../utils/api";
import { clearToken, getToken, setToken } from "../utils/token";
import { reconnectSocket, socket } from "../socket";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  // Restore the session once on load, then open the socket (as the user, or as a guest).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (getToken()) {
        try {
          const { data } = await API.get("/auth/me");
          if (!cancelled) setUser(data);
        } catch {
          clearToken();
        }
      }
      if (!cancelled) {
        setLoading(false);
        socket.connect();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const applyAuth = useCallback((data, remember) => {
    setToken(data.token, remember);
    setUser(data.user);
    reconnectSocket();
  }, []);

  const login = useCallback(
    async (email, password, remember) => {
      const { data } = await API.post("/auth/login", { email, password });
      applyAuth(data, remember);
    },
    [applyAuth]
  );

  const register = useCallback(
    async (name, email, password) => {
      const { data } = await API.post("/auth/register", { name, email, password });
      applyAuth(data, false);
    },
    [applyAuth]
  );

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    reconnectSocket();
  }, []);

  useEffect(() => {
    window.addEventListener("auth:expired", logout);
    return () => window.removeEventListener("auth:expired", logout);
  }, [logout]);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, setUser }),
    [user, loading, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
