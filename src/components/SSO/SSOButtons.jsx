import React, { useEffect, useState } from "react";
import { Button, Divider, Stack, Typography } from "@mui/material";
import axios from "axios";
const BRAND = {
  google: { label: "Continue with Google", bg: "#fff", color: "#111", border: "#dadce0" },
  azure: { label: "Continue with Microsoft", bg: "#2F2F2F", color: "#fff", border: "#2F2F2F" },
  okta: { label: "Continue with Okta", bg: "#007DC1", color: "#fff", border: "#007DC1" },
};

export default function SSOButtons() {
  const [providers, setProviders] = useState({});

  useEffect(() => {
    (async () => {
      try { const res = await axios.get(`/api/sso/status`); setProviders(res.data.data || {}); }
      catch {}
    })();
  }, []);

  const go = (p) => { window.location.href = `/api/sso/${p}/start`; };

  const available = Object.entries(providers).filter(([, v]) => v);
  if (available.length === 0) return null;

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" alignItems="center" spacing={2}>
        <Divider sx={{ flex: 1 }} />
        <Typography variant="caption" color="text.secondary">OR</Typography>
        <Divider sx={{ flex: 1 }} />
      </Stack>
      {available.map(([p]) => (
        <Button
          key={p}
          fullWidth size="large" variant="outlined"
          onClick={() => go(p)}
          sx={{ bgcolor: BRAND[p]?.bg, color: BRAND[p]?.color, borderColor: BRAND[p]?.border, "&:hover": { bgcolor: BRAND[p]?.bg, opacity: 0.9, borderColor: BRAND[p]?.border } }}
        >
          {BRAND[p]?.label || `Continue with ${p}`}
        </Button>
      ))}
    </Stack>
  );
}
