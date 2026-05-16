import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const HIERARCHY = {
  admin: ["admin", "hr", "storemanager", "manager", "employee"],
  hr: ["hr", "manager", "employee"],
  storemanager: ["storemanager", "employee"],
  manager: ["manager", "employee"],
  employee: ["employee"],
};

export default function RoleGuard({ allowed = [], children, fallback = "/" }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const role = (user?.role || "").toLowerCase();
  const effective = HIERARCHY[role] || [role];
  const allowedLower = allowed.map((r) => r.toLowerCase());
  const ok = effective.some((r) => allowedLower.includes(r));
  if (!ok) return <Navigate to={fallback} replace />;
  return children;
}
