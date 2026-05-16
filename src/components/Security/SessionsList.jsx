import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import DevicesIcon from "@mui/icons-material/Devices";
import LogoutIcon from "@mui/icons-material/Logout";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState, useConfirm } from "../ui";

export default function SessionsList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try { const res = await api.get("/api/security/sessions"); setRows(res.data.data || []); }
    catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const revoke = async (id) => {
    const ok = await confirm({ title: "Sign out this session?", destructive: true });
    if (!ok) return;
    try { await api.post(`/api/security/sessions/${id}/revoke`); toast.success("Session revoked"); load(); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const revokeOthers = async () => {
    const ok = await confirm({
      title: "Sign out all other sessions?",
      message: "Your current session stays active; every other device will be signed out.",
      destructive: true,
      confirmText: "Sign out others",
    });
    if (!ok) return;
    try { await api.post("/api/security/sessions/revoke-others"); toast.success("All other sessions revoked"); load(); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const revokeAll = async () => {
    const ok = await confirm({
      title: "Sign out EVERY session including this one?",
      message: "You'll be forced to log in again right after. Use 'Sign out others' instead if you want to keep this device active.",
      destructive: true,
      confirmText: "Sign out all",
    });
    if (!ok) return;
    try { await api.post("/api/security/sessions/revoke-all"); toast.success("Done"); load(); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const fmtGeo = (s) => {
    const parts = [s.geoCity, s.geoCountry].filter(Boolean);
    return parts.length ? parts.join(", ") : (s.ip || "Unknown location");
  };

  return (
    <Box p={3}>
      <PageHeader title="Active Sessions" subtitle="Devices currently signed in to your account" icon={<DevicesIcon />}
        actions={[
          <Button key="others" color="warning" variant="outlined" startIcon={<LogoutIcon />} onClick={revokeOthers} disabled={rows.length < 2}>Sign out others</Button>,
          <Button key="all" color="error" onClick={revokeAll} disabled={rows.length === 0}>Sign out all</Button>,
        ]} />

      {loading ? <Typography>Loading...</Typography>
        : rows.length === 0 ? <EmptyState title="No active sessions" description="You're only signed in on this device" />
        : (
          <Stack spacing={1}>
            {rows.map((s) => (
              <Card key={s._id}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="subtitle2">{s.device || s.userAgent?.slice(0, 60) || "Unknown device"}</Typography>
                        {s.current && <Chip size="small" label="This device" color="success" />}
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        📍 {fmtGeo(s)} • Last seen: {new Date(s.lastSeenAt).toLocaleString()}
                      </Typography>
                    </Box>
                    {!s.current && <Button size="small" color="error" onClick={() => revoke(s._id)}>Revoke</Button>}
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
    </Box>
  );
}
