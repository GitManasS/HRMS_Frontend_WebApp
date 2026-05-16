import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, LinearProgress, Stack, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip } from "../ui";

export default function OnboardingList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({ employeeId: "", startDate: "", buddyEmployeeId: "", managerEmployeeId: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiGet(endpoints.onboarding.list);
      setItems(res.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.employeeId || !form.startDate) return toast.error("Employee ID and start date required");
    try {
      await apiPost(endpoints.onboarding.create, form);
      toast.success("Onboarding started with default checklist");
      setOpen(false);
      setForm({ employeeId: "", startDate: "", buddyEmployeeId: "", managerEmployeeId: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "employeeName", label: "Employee", render: (r) => <Box><Typography fontWeight={500}>{r.employeeName}</Typography><Typography variant="caption" color="text.secondary">{r.employeeId}</Typography></Box>, searchValue: (r) => `${r.employeeName} ${r.employeeId}` },
    { field: "startDate", label: "Start Date", render: (r) => new Date(r.startDate).toLocaleDateString() },
    { field: "managerEmployeeId", label: "Manager", render: (r) => r.managerEmployeeId || "—" },
    { field: "buddyEmployeeId", label: "Buddy", render: (r) => r.buddyEmployeeId || "—" },
    {
      field: "completionPercent", label: "Progress", width: 180,
      render: (r) => (
        <Box sx={{ minWidth: 140 }}>
          <LinearProgress variant="determinate" value={r.completionPercent || 0} sx={{ height: 8, borderRadius: 1 }} />
          <Typography variant="caption" color="text.secondary">{r.completionPercent || 0}% complete</Typography>
        </Box>
      ),
    },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="Onboarding"
        subtitle="Track new hires through their joining checklist"
        icon={<AssignmentIndIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Start Onboarding</Button>]}
      />

      <DataTable
        rows={items}
        columns={columns}
        loading={loading}
        onRowClick={(r) => navigate(`/onboarding/${r._id}`)}
        filters={[{ key: "status", label: "Status", field: "status", options: ["not_started", "in_progress", "completed", "cancelled"].map((s) => ({ value: s, label: s })) }]}
        emptyTitle="No onboardings yet"
        emptyDescription="Start an onboarding for a new hire to track their joining formalities"
        emptyCTA={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Start Onboarding</Button>}
        exportFilename="onboarding.csv"
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Start Onboarding</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Employee ID" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="date" label="Start Date" InputLabelProps={{ shrink: true }} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Manager Employee ID" value={form.managerEmployeeId} onChange={(e) => setForm({ ...form, managerEmployeeId: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Buddy Employee ID" value={form.buddyEmployeeId} onChange={(e) => setForm({ ...form, buddyEmployeeId: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={create}>Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
