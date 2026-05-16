import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, TextField } from "@mui/material";
import AssessmentIcon from "@mui/icons-material/Assessment";
import AddIcon from "@mui/icons-material/Add";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, useConfirm } from "../ui";

export default function ReviewCycles() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", type: "annual", startDate: "", endDate: "", ratingScale: 5 });
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/performance/cycles");
      setRows(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.name || !form.startDate || !form.endDate) return toast.error("Name and dates required");
    try {
      await api.put("/api/performance/cycles", form);
      toast.success("Cycle saved");
      setOpen(false); setForm({ name: "", type: "annual", startDate: "", endDate: "", ratingScale: 5 });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const activate = async (row) => {
    const ok = await confirm({ title: "Activate review cycle?", message: "This creates review tasks for all active employees and their managers.", confirmText: "Activate" });
    if (!ok) return;
    try {
      await api.post(`/api/performance/cycles/${row._id}/activate`);
      toast.success("Cycle activated"); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "name", label: "Name" },
    { field: "type", label: "Type", render: (r) => r.type?.replace("_", " ") },
    { field: "startDate", label: "Start", render: (r) => new Date(r.startDate).toLocaleDateString() },
    { field: "endDate", label: "End", render: (r) => new Date(r.endDate).toLocaleDateString() },
    { field: "ratingScale", label: "Rating Scale", align: "right" },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    {
      label: "Actions", sortable: false, exportable: false,
      render: (r) => r.status === "draft" ? <Button size="small" startIcon={<PlayArrowIcon />} onClick={(e) => { e.stopPropagation(); activate(r); }}>Activate</Button> : null,
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Review Cycles" subtitle="Set up and manage performance review cycles" icon={<AssessmentIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>New Cycle</Button>]} />

      <DataTable rows={rows} columns={columns} loading={loading}
        emptyTitle="No review cycles" emptyDescription="Create your first annual/half-yearly/quarterly cycle" exportFilename="cycles.csv" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Review Cycle</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12}><TextField size="small" fullWidth label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" select fullWidth label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <MenuItem value="annual">Annual</MenuItem><MenuItem value="half_yearly">Half-Yearly</MenuItem><MenuItem value="quarterly">Quarterly</MenuItem>
              <MenuItem value="probation">Probation</MenuItem><MenuItem value="ad_hoc">Ad-hoc</MenuItem>
            </TextField></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="number" label="Rating Scale" value={form.ratingScale} onChange={(e) => setForm({ ...form, ratingScale: Number(e.target.value) })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="date" label="Start Date" InputLabelProps={{ shrink: true }} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="date" label="End Date" InputLabelProps={{ shrink: true }} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
