import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";
import { setTokens, setRole } from "../../api/client";

export default function SSOCallback() {
  const [params] = useSearchParams();
  const nav = useNavigate();

  useEffect(() => {
    const token = params.get("token");
    const refreshToken = params.get("refreshToken");
    const role = params.get("role");
    const employeeid = params.get("employeeid");
    const name = params.get("name");
    const redirect = params.get("redirect") || "/";
    if (token) {
      setTokens({ token, refreshToken });
      if (role) setRole(role);
      if (employeeid) sessionStorage.setItem("employeeid", employeeid);
      if (name) sessionStorage.setItem("name", name);
      window.location.href = redirect;
    } else {
      nav("/login?error=sso_failed");
    }
  }, [params, nav]);

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
      <CircularProgress />
      <Typography>Signing you in...</Typography>
    </Box>
  );
}
