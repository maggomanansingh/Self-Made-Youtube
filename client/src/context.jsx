import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api, { payload } from "./api";

const ThemeContext = createContext(null);
const AuthContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("ojas-theme") || localStorage.getItem("vyora-theme") || "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ojas-theme", theme);
  }, [theme]);
  const value = useMemo(() => ({ theme, toggleTheme: () => setTheme((v) => v === "dark" ? "light" : "dark") }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const refreshUser = async () => {
    try { const res = await api.get("/users/get-user"); setUser(payload(res)?.user || payload(res)); }
    catch { setUser(null); }
    finally { setLoading(false); }
  };
  useEffect(() => { refreshUser(); }, []);
  const logout = async () => { await api.post("/users/logout"); setUser(null); };
  const value = useMemo(() => ({ user, setUser, loading, refreshUser, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);