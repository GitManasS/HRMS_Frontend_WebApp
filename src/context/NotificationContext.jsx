import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import { socketServerUrl } from "../api/config";
import { toast } from "react-toastify";
import api, { getToken } from "../api/client";
import { endpoints } from "../api/endpoints";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const socketRef = useRef(null);

  // A notification is unread if current user's id isn't in readBy (and it isn't marked read locally)
  const myId = user?.employeeid;
  const isRead = useCallback((n) => {
    if (n.read) return true;
    if (Array.isArray(n.readBy) && myId && n.readBy.includes(myId)) return true;
    return false;
  }, [myId]);

  const unreadCount = useMemo(() => items.filter((n) => !isRead(n)).length, [items, isRead]);

  const fetchAll = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await api.get(endpoints.notifications.fetch);
      const data = res.data?.notifications || (Array.isArray(res.data?.data) ? res.data.data : []);
      // newest first
      data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setItems(data);
    } catch (_) {
      // silent
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const markRead = useCallback(async (id) => {
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true, readBy: [...(n.readBy || []), myId] } : n)));
    try { await api.post("/api/notification/read", { notificationId: id }); } catch (_) {}
  }, [myId]);

  const markAllRead = useCallback(async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    try { await api.post("/api/notification/read", { all: true }); } catch (_) {}
  }, []);

  const dismiss = useCallback(async (id) => {
    setItems((prev) => prev.filter((n) => (n._id || n.id) !== id));
    try {
      await api.post(endpoints.notifications.dismiss, { notificationId: id });
    } catch (_) {}
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchAll();
  }, [isAuthenticated, fetchAll]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (socketRef.current) { socketRef.current.disconnect(); socketRef.current = null; }
      return;
    }
    const token = getToken();
    const socket = io(socketServerUrl(), {
      auth: { token },
      query: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
    });
    socketRef.current = socket;

    // Join user-specific room so targeted notifications land only here
    if (user?.employeeid) {
      socket.emit("join_user", user.employeeid);
      socket.on("connect", () => socket.emit("join_user", user.employeeid));
    }

    const onNotif = (payload) => {
      setItems((prev) => [{
        _id: payload._id || payload.id || `tmp-${Date.now()}`,
        ...payload,
        read: false,
        createdAt: payload.createdAt || new Date().toISOString(),
      }, ...prev]);
      if (payload.title || payload.message) {
        const severity = payload.severity;
        const toastFn = severity === "danger" ? toast.error : severity === "warning" ? toast.warn : severity === "success" ? toast.success : toast.info;
        toastFn(payload.title ? `${payload.title}: ${payload.message || ""}` : payload.message);
      }
    };

    socket.on("notification", onNotif);
    socket.on("announcement_new", (p) => onNotif({
      kind: "announcement.posted", title: "📢 New announcement", message: p.title,
      url: "/announcements", severity: "info",
    }));

    // Server forced logout (session revoked from elsewhere)
    const onRevoke = () => {
      toast.error("Your session was revoked. Please log in again.");
      try {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("refreshToken");
        sessionStorage.removeItem("role");
        sessionStorage.removeItem("employeeid");
        sessionStorage.removeItem("name");
      } catch (_) {}
      window.location.href = "/login";
    };
    socket.on("session_revoked", onRevoke);

    return () => {
      socket.off("notification", onNotif);
      socket.off("announcement_new");
      socket.off("session_revoked", onRevoke);
      socket.disconnect();
    };
  }, [isAuthenticated, user?.employeeid]);

  const value = useMemo(() => ({ items, unreadCount, loading, fetchAll, markAllRead, markRead, dismiss, isRead }), [items, unreadCount, loading, fetchAll, markAllRead, markRead, dismiss, isRead]);

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used inside <NotificationProvider>");
  return ctx;
}
