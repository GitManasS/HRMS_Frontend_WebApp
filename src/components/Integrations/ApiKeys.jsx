import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Stack, TextField, Typography } from "@mui/material";
import KeyIcon from "@mui/icons-material/Key";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, useConfirm } from "../ui";

export default function ApiKeys() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", scopes: "", expiresInDays: 90 });
  const [newKey, setNewKey] = useState(null);
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try { const res = await api.get("/api/integrations/api-keys"); setRows(res.data.data || []); }
    catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.name) return toast.error("Name required");
    try {
      const res = await api.post("/api/integrations/api-keys", {
        name: form.name,
        scopes: form.scopes.split(",").map((s) => s.trim()).filter(Boolean),
        expiresInDays: Number(form.expiresInDays) || 0,
      });
      setNewKey(res.data.data.key);
      setOpen(false); setForm({ name: "", scopes: "", expiresInDays: 90 });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const revoke = async (row) => {
    const ok = await confirm({ title: "Revoke API key?", message: row.name, destructive: true, confirmText: "Revoke" });
    if (!ok) return;
    try { await api.post(`/api/integrations/api-keys/${row._id}/revoke`); load(); toast.success("Revoked"); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const copy = () => { navigator.clipboard.writeText(newKey); toast.success("Copied to clipboard"); };

  const columns = [
    { field: "name", label: "Name" },
    { field: "keyPrefix", label: "Prefix", render: (r) => <Typography fontFamily="monospace">{r.keyPrefix}…</Typography> },
    { field: "scopes", label: "Scopes", render: (r) => (r.scopes || []).join(", ") || "—" },
    { field: "expiresAt", label: "Expires", render: (r) => r.expiresAt ? new Date(r.expiresAt).toLocaleDateString() : "Never" },
    { field: "lastUsedAt", label: "Last Used", render: (r) => r.lastUsedAt ? new Date(r.lastUsedAt).toLocaleDateString() : "Never" },
    {
      label: "Action", sortable: false, exportable: false,
      render: (r) => <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); revoke(r); }}><DeleteIcon fontSize="small" /></IconButton>,
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="API Keys" subtitle="Create keys for external scripts and integrations" icon={<KeyIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Create API Key</Button>]} />

      {newKey && (
        <Alert severity="warning" sx={{ mb: 3 }}
          action={<IconButton size="small" onClick={copy}><ContentCopyIcon fontSize="small" /></IconButton>}>
          <Typography variant="subtitle2">Copy your new key now — it won't be shown again</Typography>
          <Typography fontFamily="monospace" fontSize={13} sx={{ wordBreak: "break-all" }}>{newKey}</Typography>
        </Alert>
      )}

      <DataTable rows={rows} columns={columns} loading={loading} exportFilename="api-keys.csv"
        emptyTitle="No API keys" emptyDescription="Create a key to integrate from scripts and external apps" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New API Key</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField size="small" fullWidth label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField size="small" fullWidth label="Scopes (comma-separated)" value={form.scopes} onChange={(e) => setForm({ ...form, scopes: e.target.value })} helperText="e.g. read:employees, write:leave" />
            <TextField size="small" fullWidth type="number" label="Expires in (days)" value={form.expiresInDays} onChange={(e) => setForm({ ...form, expiresInDays: e.target.value })} helperText="0 or empty = no expiry" />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={create}>Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
