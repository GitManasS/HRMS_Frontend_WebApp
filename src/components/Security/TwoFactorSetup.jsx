import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, Chip, Stack, TextField, Typography } from "@mui/material";
import SecurityIcon from "@mui/icons-material/Security";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, SectionCard } from "../ui";

export default function TwoFactorSetup() {
  const [status, setStatus] = useState(null);
  const [setupData, setSetupData] = useState(null);
  const [token, setToken] = useState("");
  const [backupCodes, setBackupCodes] = useState(null);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryPhone, setRecoveryPhone] = useState("");
  const [savingRecovery, setSavingRecovery] = useState(false);

  const loadStatus = async () => {
    try { const res = await api.get("/api/security/2fa/status"); setStatus(res.data.data); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };
  useEffect(() => { loadStatus(); }, []);

  const beginSetup = async () => {
    try { const res = await api.post("/api/security/2fa/setup"); setSetupData(res.data.data); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const confirmEnable = async () => {
    try {
      const res = await api.post("/api/security/2fa/enable", { token });
      setBackupCodes(res.data.data.backupCodes);
      setSetupData(null);
      toast.success("2FA enabled!");
      loadStatus();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const disable = async () => {
    try { await api.post("/api/security/2fa/disable"); toast.success("2FA disabled"); loadStatus(); setBackupCodes(null); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const regenerateBackup = async () => {
    if (!window.confirm("Regenerate backup codes? Previous codes will stop working immediately.")) return;
    try {
      const res = await api.post("/api/security/2fa/backup-codes/regenerate");
      setBackupCodes(res.data.data.codes);
      toast.success("New backup codes generated");
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const saveRecovery = async () => {
    setSavingRecovery(true);
    try {
      await api.put("/api/security/2fa/recovery", { recoveryEmail, recoveryPhone });
      toast.success("Recovery channel saved");
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setSavingRecovery(false); }
  };

  const copyCodes = () => {
    if (!backupCodes) return;
    navigator.clipboard.writeText(backupCodes.join("\n"));
    toast.success("Backup codes copied to clipboard");
  };

  return (
    <Box p={3}>
      <PageHeader title="Two-Factor Authentication" subtitle="Add an extra layer of security to your account" icon={<SecurityIcon />} />

      <SectionCard>
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Typography>Status:</Typography>
            <Chip label={status?.enabled ? "Enabled" : "Disabled"} color={status?.enabled ? "success" : "default"} />
          </Stack>

          {!status?.enabled && !setupData && (
            <Alert severity="info">Turn on 2FA to secure your account with a time-based one-time code in addition to your password.</Alert>
          )}

          {!status?.enabled && !setupData && (
            <Button variant="contained" onClick={beginSetup}>Set Up 2FA</Button>
          )}

          {setupData && (
            <>
              <Alert severity="info">
                Install an authenticator app (Google Authenticator, Authy, 1Password) and scan the QR code below, or enter the secret manually.
              </Alert>
              <Box sx={{ textAlign: "center" }}>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(setupData.otpauthUrl)}`}
                  alt="2FA QR"
                  style={{ maxWidth: 240 }}
                />
                <Typography variant="caption" display="block" sx={{ mt: 1, fontFamily: "monospace" }}>{setupData.secret}</Typography>
              </Box>
              <TextField size="small" label="Enter 6-digit code from app" value={token} onChange={(e) => setToken(e.target.value)} inputProps={{ maxLength: 6 }} />
              <Button variant="contained" onClick={confirmEnable}>Enable 2FA</Button>
            </>
          )}

          {backupCodes && (
            <Alert severity="warning" action={<Button size="small" onClick={copyCodes}>Copy all</Button>}>
              <Typography variant="subtitle2">Save these backup codes somewhere safe</Typography>
              <Typography variant="caption" display="block">Each can be used once to sign in if you lose your device.</Typography>
              <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
                {backupCodes.map((c) => <Chip key={c} label={c} sx={{ fontFamily: "monospace" }} />)}
              </Stack>
            </Alert>
          )}

          {status?.enabled && !backupCodes && (
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Button variant="outlined" onClick={regenerateBackup}>Regenerate backup codes</Button>
              <Button color="error" onClick={disable}>Disable 2FA</Button>
            </Stack>
          )}
        </Stack>
      </SectionCard>

      {status?.enabled && (
        <SectionCard sx={{ mt: 2 }}>
          <Typography variant="h6" gutterBottom>Recovery channels</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
            Alternate channels to recover your account if you lose access to your authenticator and all backup codes.
          </Typography>
          <Stack spacing={2}>
            <TextField
              size="small" fullWidth label="Recovery email"
              type="email" value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              helperText="Use a personal email — not the one tied to this account"
            />
            <TextField
              size="small" fullWidth label="Recovery phone"
              value={recoveryPhone} onChange={(e) => setRecoveryPhone(e.target.value)}
              helperText="Used for SMS recovery codes (when SMS gateway is configured)"
            />
            <Box>
              <Button variant="contained" onClick={saveRecovery} disabled={savingRecovery}>
                {savingRecovery ? "Saving…" : "Save recovery channels"}
              </Button>
            </Box>
          </Stack>
        </SectionCard>
      )}
    </Box>
  );
}
