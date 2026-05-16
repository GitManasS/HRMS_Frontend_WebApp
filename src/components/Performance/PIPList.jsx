import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, IconButton, Stack, Switch, TextField, Typography } from "@mui/material";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import AddIcon from "@mui/icons-material/Add";
import AssessmentIcon from "@mui/icons-material/Assessment";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import VerifiedIcon from "@mui/icons-material/Verified";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip } from "../ui";
import { useAuth } from "../../context/AuthContext";

export default function PIPList() {
  const { hasRole } = useAuth();
  const isHR = hasRole && hasRole("admin", "hr");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ employeeId: "", managerId: "", reason: "", startDate: "", endDate: "", expectations: "" });
  const [midPointTarget, setMidPointTarget] = useState(null);
  const [midPointForm, setMidPointForm] = useState({ assessment: "", onTrack: true, recommendations: "" });
  const [criteriaTarget, setCriteriaTarget] = useState(null);
  const [hrSignOffTarget, setHrSignOffTarget] = useState(null);
  const [hrSignOffForm, setHrSignOffForm] = useState({ approved: true, notes: "" });
  const [attachTarget, setAttachTarget] = useState(null);
  const [attachForm, setAttachForm] = useState({ name: "", url: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/performance/pips");
      setRows(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.employeeId || !form.reason || !form.startDate || !form.endDate) return toast.error("All fields required");
    try {
      await api.post("/api/performance/pips", form);
      toast.success("PIP created");
      setOpen(false); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const submitMidPoint = async () => {
    try {
      await api.post(endpoints.performance.pipMidPoint(midPointTarget._id), midPointForm);
      toast.success("Mid-point review submitted");
      setMidPointTarget(null);
      setMidPointForm({ assessment: "", onTrack: true, recommendations: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const updateCriteriaItem = async (criteria) => {
    try {
      await api.post(endpoints.performance.pipCriteria(criteriaTarget._id), { criteria });
      toast.success("Criteria updated");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const addAttachment = async () => {
    if (!attachForm.name || !attachForm.url) return toast.error("Name and URL required");
    try {
      await api.post(endpoints.performance.pipAttachment(attachTarget._id), attachForm);
      toast.success("Attachment added");
      setAttachTarget(null);
      setAttachForm({ name: "", url: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const hrSignOff = async () => {
    try {
      await api.post(endpoints.performance.pipHRSignOff(hrSignOffTarget._id), hrSignOffForm);
      toast.success("HR sign-off recorded");
      setHrSignOffTarget(null);
      setHrSignOffForm({ approved: true, notes: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "employeeId", label: "Employee" },
    { field: "reason", label: "Reason", wrap: true },
    { field: "startDate", label: "Start", render: (r) => new Date(r.startDate).toLocaleDateString() },
    { field: "endDate", label: "End", render: (r) => new Date(r.endDate).toLocaleDateString() },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { field: "outcome", label: "Outcome", render: (r) => r.outcome ? <StatusChip status={r.outcome} /> : "—" },
    { field: "employeeAcknowledged", label: "Ack", render: (r) => r.employeeAcknowledged ? "✓" : "—" },
    { field: "hrSignOff", label: "HR", render: (r) => r.hrSignOff?.approved ? <Chip size="small" icon={<VerifiedIcon />} label="Signed" color="success" /> : "—" },
    {
      label: "Actions", sortable: false, exportable: false,
      render: (r) => (
        <Stack direction="row" spacing={0.5}>
          {r.status === "active" && (
            <IconButton size="small" title="Mid-point review" onClick={(e) => { e.stopPropagation(); setMidPointTarget(r); }}><AssessmentIcon fontSize="small" /></IconButton>
          )}
          <IconButton size="small" title="Criteria" onClick={(e) => { e.stopPropagation(); setCriteriaTarget(r); }}><FactCheckIcon fontSize="small" /></IconButton>
          <IconButton size="small" title="Attach" onClick={(e) => { e.stopPropagation(); setAttachTarget(r); }}><AttachFileIcon fontSize="small" /></IconButton>
          {isHR && !r.hrSignOff?.approved && (
            <IconButton size="small" title="HR sign-off" color="success" onClick={(e) => { e.stopPropagation(); setHrSignOffTarget(r); }}><VerifiedIcon fontSize="small" /></IconButton>
          )}
        </Stack>
      ),
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Performance Improvement Plans" subtitle="Structured support plans for underperforming employees" icon={<ReportProblemIcon />}
        actions={hasRole("admin", "hr", "manager") ? [<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Initiate PIP</Button>] : undefined} />

      <DataTable rows={rows} columns={columns} loading={loading}
        filters={[{ key: "status", label: "Status", field: "status", options: ["draft", "active", "extended", "successful", "failed", "cancelled"].map((s) => ({ value: s, label: s })) }]}
        emptyTitle="No active PIPs" emptyDescription="PIPs are created when performance concerns require a structured intervention"
        exportFilename="pips.csv" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Initiate PIP</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Employee ID" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Manager ID" value={form.managerId} onChange={(e) => setForm({ ...form, managerId: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="date" label="Start Date" InputLabelProps={{ shrink: true }} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="date" label="End Date" InputLabelProps={{ shrink: true }} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField size="small" fullWidth multiline rows={3} label="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField size="small" fullWidth multiline rows={3} label="Expectations" value={form.expectations} onChange={(e) => setForm({ ...form, expectations: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={create}>Create PIP</Button>
        </DialogActions>
      </Dialog>

      {/* Mid-point review */}
      <Dialog open={!!midPointTarget} onClose={() => setMidPointTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Mid-point review: {midPointTarget?.employeeId}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField fullWidth multiline rows={3} label="Assessment"
              value={midPointForm.assessment} onChange={(e) => setMidPointForm({ ...midPointForm, assessment: e.target.value })} />
            <FormControlLabel
              control={<Switch checked={midPointForm.onTrack} onChange={(e) => setMidPointForm({ ...midPointForm, onTrack: e.target.checked })} />}
              label={midPointForm.onTrack ? "On track" : "Off track — intervention needed"}
            />
            <TextField fullWidth multiline rows={3} label="Recommendations"
              value={midPointForm.recommendations} onChange={(e) => setMidPointForm({ ...midPointForm, recommendations: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMidPointTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={submitMidPoint}>Submit</Button>
        </DialogActions>
      </Dialog>

      {/* Criteria checklist */}
      <Dialog open={!!criteriaTarget} onClose={() => setCriteriaTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Success criteria: {criteriaTarget?.employeeId}</DialogTitle>
        <DialogContent>
          <Stack spacing={1} sx={{ mt: 1 }}>
            {(criteriaTarget?.successCriteria || []).length === 0 && (
              <Alert severity="info">No success criteria defined yet. Add one to track completion.</Alert>
            )}
            {(criteriaTarget?.successCriteria || []).map((c, i) => (
              <Stack key={i} direction="row" spacing={1} alignItems="center">
                <Checkbox checked={c.met} onChange={(e) => {
                  const updated = [...criteriaTarget.successCriteria];
                  updated[i] = { ...updated[i], met: e.target.checked, verifiedAt: e.target.checked ? new Date() : null };
                  setCriteriaTarget({ ...criteriaTarget, successCriteria: updated });
                }} />
                <TextField fullWidth size="small" value={c.criterion} onChange={(e) => {
                  const updated = [...criteriaTarget.successCriteria];
                  updated[i] = { ...updated[i], criterion: e.target.value };
                  setCriteriaTarget({ ...criteriaTarget, successCriteria: updated });
                }} />
                <IconButton size="small" onClick={() => {
                  const updated = criteriaTarget.successCriteria.filter((_, idx) => idx !== i);
                  setCriteriaTarget({ ...criteriaTarget, successCriteria: updated });
                }}>✕</IconButton>
              </Stack>
            ))}
            <Button size="small" onClick={() => setCriteriaTarget({
              ...criteriaTarget,
              successCriteria: [...(criteriaTarget?.successCriteria || []), { criterion: "", met: false }],
            })}>
              + Add criterion
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCriteriaTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={() => { updateCriteriaItem(criteriaTarget.successCriteria); setCriteriaTarget(null); }}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Attachments */}
      <Dialog open={!!attachTarget} onClose={() => setAttachTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Add attachment: {attachTarget?.employeeId}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {(attachTarget?.attachments || []).length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary">Existing attachments</Typography>
                {(attachTarget?.attachments || []).map((a, i) => (
                  <Chip key={i} label={a.name} component="a" href={a.url} target="_blank" clickable sx={{ mr: 0.5, mt: 0.5 }} />
                ))}
              </Box>
            )}
            <TextField fullWidth label="Name" placeholder="e.g. Mid-month coaching notes"
              value={attachForm.name} onChange={(e) => setAttachForm({ ...attachForm, name: e.target.value })} />
            <TextField fullWidth label="File URL"
              value={attachForm.url} onChange={(e) => setAttachForm({ ...attachForm, url: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAttachTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={addAttachment}>Attach</Button>
        </DialogActions>
      </Dialog>

      {/* HR sign-off */}
      <Dialog open={!!hrSignOffTarget} onClose={() => setHrSignOffTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>HR sign-off: {hrSignOffTarget?.employeeId}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Alert severity="info">
              HR sign-off is required before any final outcome (successful/failed) is recorded.
            </Alert>
            <FormControlLabel
              control={<Switch checked={hrSignOffForm.approved} onChange={(e) => setHrSignOffForm({ ...hrSignOffForm, approved: e.target.checked })} />}
              label={hrSignOffForm.approved ? "Approve" : "Withhold approval"}
            />
            <TextField fullWidth multiline rows={3} label="Notes"
              value={hrSignOffForm.notes} onChange={(e) => setHrSignOffForm({ ...hrSignOffForm, notes: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHrSignOffTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={hrSignOff}>Record sign-off</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
