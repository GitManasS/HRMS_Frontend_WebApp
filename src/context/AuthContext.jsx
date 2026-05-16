import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { apiPost, clearAuth, getToken, setRole, setTokens } from "../api/client";
import { endpoints } from "../api/endpoints";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = getToken();
    if (!token) return null;
    try {
      const decoded = jwtDecode(token);
      if (decoded.exp && decoded.exp * 1000 < Date.now()) return null;
      return decoded.employee || decoded;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const decoded = jwtDecode(token);
      if (decoded.exp) {
        const msUntilExpiry = decoded.exp * 1000 - Date.now();
        if (msUntilExpiry <= 0) {
          clearAuth();
          setUser(null);
        }
      }
    } catch {
      clearAuth();
      setUser(null);
    }
  }, []);

  const login = async (email, password) => {
    const data = await apiPost(endpoints.auth.login, { email, password });
    setTokens({ token: data.token, refreshToken: data.refreshToken });
    if (data.employee?.role) setRole(data.employee.role);
    if (data.employee?.employeeid) sessionStorage.setItem("employeeid", data.employee.employeeid);
    if (data.employee?.name) sessionStorage.setItem("name", data.employee.name);
    setUser(data.employee);
    return data;
  };

  const logout = () => {
    clearAuth();
    setUser(null);
    window.location.href = "/login";
  };

  const hasRole = (...roles) => {
    if (!user) return false;
    const role = (user.role || "").toLowerCase();
    return roles.flat().map((r) => r.toLowerCase()).includes(role);
  };

  const value = useMemo(
    () => ({ user, login, logout, hasRole, isAuthenticated: !!user }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
