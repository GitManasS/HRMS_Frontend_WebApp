import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem, Stack, Switch, TextField, Typography } from "@mui/material";
import AutoModeIcon from "@mui/icons-material/AutoMode";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, useConfirm } from "../ui";

const TRIGGERS = [
  "leave_submitted", "reimbursement_submitted", "overtime_submitted", "travel_submitted",
  "employee_created", "employee_resigned", "loan_requested", "pip_initiated",
  "attendance_regularization", "offer_accepted", "goal_completed", "review_submitted",
];
const STEP_TYPES = ["approval", "notification", "field_update", "webhook", "email"];
const APPROVER_RULES = ["manager", "hr", "admin", "skip_level", "specific_employee", "role_based"];

export default function WorkflowsList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(defaultForm());
  const confirm = useConfirm();

  function defaultForm() {
    return { name: "", description: "", trigger: "leave_submitted", active: true, conditions: [], steps: [{ order: 1, type: "approval", name: "Manager approval", config: { approverRule: "manager" } }] };
  }

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/workflows");
      setRows(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.name) return toast.error("Name required");
    try {
      await api.put("/api/workflows", form);
      toast.success("Saved"); setOpen(false); setForm(defaultForm()); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const toggle = async (row) => {
    try { await api.patch(`/api/workflows/${row._id}/toggle`); load(); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const remove = async (row) => {
    const ok = await confirm({ title: "Delete workflow?", message: row.name, destructive: true });
    if (!ok) return;
    try { await api.delete(`/api/workflows/${row._id}`); load(); toast.success("Deleted"); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const addStep = () => setForm({ ...form, steps: [...form.steps, { order: form.steps.length + 1, type: "notification", name: "", config: {} }] });
  const updateStep = (idx, patch) => {
    const steps = [...form.steps]; steps[idx] = { ...steps[idx], ...patch };
    setForm({ ...form, steps });
  };
  const updateStepConfig = (idx, patch) => {
    const steps = [...form.steps]; steps[idx] = { ...steps[idx], config: { ...steps[idx].config, ...patch } };
    setForm({ ...form, steps });
  };
  const removeStep = (idx) => setForm({ ...form, steps: form.steps.filter((_, i) => i !== idx).map((s, i) => ({ ...s, order: i + 1 })) });

  const columns = [
    { field: "name", label: "Name" },
    { field: "trigger", label: "Trigger", render: (r) => <Chip size="small" label={r.trigger?.replace(/_/g, " ")} /> },
    { field: "steps", label: "Steps", render: (r) => r.steps?.length || 0 },
    { field: "runCount", label: "Runs", align: "right" },
    { field: "active", label: "Status", render: (r) => <Switch size="small" checked={r.active} onClick={(e) => { e.stopPropagation(); toggle(r); }} /> },
    {
      label: "Actions", sortable: false, exportable: false,
      render: (r) => <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); remove(r); }}><DeleteIcon fontSize="small" /></IconButton>,
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Workflows & Automations" subtitle="Trigger actions automatically when events happen" icon={<AutoModeIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => { setForm(defaultForm()); setOpen(true); }}>New Workflow</Button>]} />

      <DataTable rows={rows} columns={columns} loading={loading} exportFilename="workflows.csv"
        emptyTitle="No workflows" emptyDescription="Automate approvals, notifications, and integrations" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>New Workflow</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
              <Grid item xs={12} sm={6}><TextField size="small" select fullWidth label="Trigger" value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })}>
                {TRIGGERS.map((t) => <MenuItem key={t} value={t}>{t.replace(/_/g, " ")}</MenuItem>)}
              </TextField></Grid>
              <Grid item xs={12}><TextField size="small" fullWidth multiline rows={2} label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Grid>
            </Grid>
            <Typography variant="subtitle2">Steps</Typography>
            {form.steps.map((s, idx) => (
              <Card key={idx} variant="outlined">
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" mb={1}>
                    <Chip size="small" label={`Step ${s.order}`} />
                    <IconButton size="small" onClick={() => removeStep(idx)}><DeleteIcon fontSize="small" /></IconButton>
                  </Stack>
                  <Grid container spacing={1}>
                    <Grid item xs={12} sm={4}><TextField size="small" select fullWidth label="Type" value={s.type} onChange={(e) => updateStep(idx, { type: e.target.value })}>
                      {STEP_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                    </TextField></Grid>
                    <Grid item xs={12} sm={8}><TextField size="small" fullWidth label="Step Name" value={s.name || ""} onChange={(e) => updateStep(idx, { name: e.target.value })} /></Grid>
                    {s.type === "approval" && (
                      <>
                        <Grid item xs={12} sm={6}><TextField size="small" select fullWidth label="Approver" value={s.config?.approverRule || "manager"} onChange={(e) => updateStepConfig(idx, { approverRule: e.target.value })}>
                          {APPROVER_RULES.map((r) => <MenuItem key={r} value={r}>{r.replace("_", " ")}</MenuItem>)}
                        </TextField></Grid>
                        <Grid item xs={12} sm={6}><TextField size="small" type="number" fullWidth label="Escalation (hours)" value={s.config?.escalationHours || ""} onChange={(e) => updateStepConfig(idx, { escalationHours: Number(e.target.value) })} /></Grid>
                      </>
                    )}
                    {s.type === "webhook" && (
                      <>
                        <Grid item xs={12} sm={8}><TextField size="small" fullWidth label="Webhook URL" value={s.config?.webhookUrl || ""} onChange={(e) => updateStepConfig(idx, { webhookUrl: e.target.value })} /></Grid>
                        <Grid item xs={12} sm={4}><TextField size="small" fullWidth label="Secret (optional)" value={s.config?.webhookSecret || ""} onChange={(e) => updateStepConfig(idx, { webhookSecret: e.target.value })} /></Grid>
                      </>
                    )}
                    {(s.type === "notification" || s.type === "email") && (
                      <>
                        <Grid item xs={12}><TextField size="small" fullWidth label="Recipient Employee IDs (comma-sep)" value={(s.config?.notifyTo || []).join(", ")} onChange={(e) => updateStepConfig(idx, { notifyTo: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /></Grid>
                        {s.type === "email" && <Grid item xs={12}><TextField size="small" fullWidth multiline rows={3} label="Email body" value={s.config?.emailTemplate || ""} onChange={(e) => updateStepConfig(idx, { emailTemplate: e.target.value })} /></Grid>}
                      </>
                    )}
                  </Grid>
                </CardContent>
              </Card>
            ))}
            <Button startIcon={<AddIcon />} onClick={addStep}>Add Step</Button>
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
