import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem, Stack, Switch, TextField, Typography } from "@mui/material";
import IntegrationInstructionsIcon from "@mui/icons-material/IntegrationInstructions";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, useConfirm } from "../ui";

const TYPES = [
  { value: "slack_incoming", label: "Slack (Incoming Webhook)" },
  { value: "teams_incoming", label: "Microsoft Teams (Incoming Webhook)" },
  { value: "webhook", label: "Generic Webhook" },
  { value: "zapier", label: "Zapier" },
];
const EVENTS = [
  "leave_submitted", "leave_approved", "reimbursement_submitted", "reimbursement_approved",
  "employee_created", "employee_resigned", "announcement_new", "ticket_new", "kudos_new",
  "travel_approved", "offer_accepted", "review_submitted", "test_event",
];

export default function IntegrationsList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: "slack_incoming", name: "", config: {}, events: [] });
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try { const res = await api.get("/api/integrations"); setRows(res.data.data || []); }
    catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.name) return toast.error("Name required");
    try {
      await api.put("/api/integrations", form);
      toast.success("Saved"); setOpen(false); setForm({ type: "slack_incoming", name: "", config: {}, events: [] }); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const test = async (row) => {
    try { await api.post(`/api/integrations/${row._id}/test`); toast.success("Test dispatched"); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const remove = async (row) => {
    const ok = await confirm({ title: "Delete integration?", message: row.name, destructive: true });
    if (!ok) return;
    try { await api.delete(`/api/integrations/${row._id}`); load(); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const toggle = async (row) => {
    try { await api.patch(`/api/integrations/${row._id}/toggle`); load(); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "name", label: "Name" },
    { field: "type", label: "Type", render: (r) => <Chip size="small" label={TYPES.find((t) => t.value === r.type)?.label || r.type} /> },
    { field: "events", label: "Events", render: (r) => (r.events || []).slice(0, 3).join(", ") + (r.events?.length > 3 ? `…+${r.events.length - 3}` : ""), wrap: true },
    { field: "active", label: "Active", render: (r) => <Switch size="small" checked={r.active} onClick={(e) => { e.stopPropagation(); toggle(r); }} /> },
    { field: "lastUsedAt", label: "Last used", render: (r) => r.lastUsedAt ? new Date(r.lastUsedAt).toLocaleString() : "—" },
    {
      label: "Actions", sortable: false, exportable: false,
      render: (r) => (
        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); test(r); }}><PlayCircleIcon fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); remove(r); }}><DeleteIcon fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Integrations" subtitle="Connect Slack, Teams, and custom webhooks" icon={<IntegrationInstructionsIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>New Integration</Button>]} />

      <DataTable rows={rows} columns={columns} loading={loading} exportFilename="integrations.csv"
        emptyTitle="No integrations yet" emptyDescription="Connect Slack or Teams to get notifications in your channels" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Integration</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField size="small" fullWidth label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField size="small" select fullWidth label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {TYPES.map((t) => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
            </TextField>
            {(form.type === "slack_incoming" || form.type === "teams_incoming") && (
              <TextField size="small" fullWidth label="Webhook URL" value={form.config.webhookUrl || ""} onChange={(e) => setForm({ ...form, config: { ...form.config, webhookUrl: e.target.value } })} />
            )}
            {form.type === "webhook" && (
              <>
                <TextField size="small" fullWidth label="URL" value={form.config.url || ""} onChange={(e) => setForm({ ...form, config: { ...form.config, url: e.target.value } })} />
                <TextField size="small" fullWidth label="Secret (sent as X-Webhook-Secret)" value={form.config.secret || ""} onChange={(e) => setForm({ ...form, config: { ...form.config, secret: e.target.value } })} />
              </>
            )}
            <TextField size="small" select fullWidth SelectProps={{ multiple: true, renderValue: (v) => (v || []).join(", ") }}
              label="Events" value={form.events} onChange={(e) => setForm({ ...form, events: e.target.value })}>
              {EVENTS.map((ev) => <MenuItem key={ev} value={ev}>{ev.replace(/_/g, " ")}</MenuItem>)}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
