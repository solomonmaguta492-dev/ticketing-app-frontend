
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authApi from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));

  // A saved token means someone logged in before, so load who they are
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    let ignore = false;
    authApi
      .getMe()
      .then((me) => {
        if (!ignore) setUser(me);
      })
      .catch(() => {
        localStorage.removeItem("token");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const { access_token } = await authApi.login(email, password);
    localStorage.setItem("token", access_token);
    try {
      const me = await authApi.getMe();
      setUser(me);
      return me;
    } catch (err) {
      localStorage.removeItem("token");
      throw err;
    }
  }, []);

  const register = useCallback(
    async (name, email, password) => {
      await authApi.register(name, email, password);
      return login(email, password);
    },
    [login],
  );

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAdmin: user?.role === "admin", login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}