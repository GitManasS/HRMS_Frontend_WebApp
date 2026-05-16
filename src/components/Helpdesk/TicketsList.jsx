import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, TextField, Typography } from "@mui/material";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import AddIcon from "@mui/icons-material/Add";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip } from "../ui";

const CATEGORIES = ["payroll", "attendance", "leave", "it_support", "hr_policy", "onboarding", "benefits", "asset", "other"];

export default function TicketsList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ subject: "", description: "", category: "hr_policy", priority: "normal" });
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/helpdesk/tickets");
      setRows(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.subject || !form.description) return toast.error("Subject and description required");
    try {
      const res = await api.post("/api/helpdesk/tickets", form);
      toast.success(`Ticket ${res.data.data.ticketNumber} created`);
      setOpen(false); setForm({ subject: "", description: "", category: "hr_policy", priority: "normal" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "ticketNumber", label: "Ticket #", render: (r) => <Typography fontFamily="monospace" fontSize={13}>{r.ticketNumber}</Typography> },
    { field: "subject", label: "Subject", wrap: true },
    { field: "category", label: "Category", render: (r) => <StatusChip status={r.category} /> },
    { field: "priority", label: "Priority", render: (r) => <StatusChip status={r.priority} /> },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { field: "assignedTo", label: "Assigned", render: (r) => r.assignedTo || "—" },
    { field: "createdAt", label: "Created", render: (r) => new Date(r.createdAt).toLocaleDateString() },
    { field: "slaDueAt", label: "SLA", render: (r) => r.slaDueAt ? new Date(r.slaDueAt).toLocaleDateString() : "—" },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Help Desk" subtitle="Raise and track HR, IT, and admin queries" icon={<SupportAgentIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>New Ticket</Button>]} />

      <DataTable rows={rows} columns={columns} loading={loading} onRowClick={(r) => nav(`/helpdesk/${r._id}`)}
        filters={[
          { key: "status", label: "Status", field: "status", options: ["open", "in_progress", "waiting", "resolved", "closed"].map((s) => ({ value: s, label: s })) },
          { key: "category", label: "Category", field: "category", options: CATEGORIES.map((c) => ({ value: c, label: c })) },
        ]}
        emptyTitle="No tickets yet" emptyDescription="Raise your first ticket for any HR or IT query"
        emptyCTA={<Button variant="contained" onClick={() => setOpen(true)}>Raise Ticket</Button>}
        exportFilename="tickets.csv" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Ticket</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField size="small" fullWidth label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            <Grid container spacing={2}>
              <Grid item xs={6}><TextField size="small" select fullWidth label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c.replace("_", " ")}</MenuItem>)}
              </TextField></Grid>
              <Grid item xs={6}><TextField size="small" select fullWidth label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {["low", "normal", "high", "urgent"].map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
              </TextField></Grid>
            </Grid>
            <TextField size="small" fullWidth multiline rows={5} label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={create}>Submit Ticket</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
