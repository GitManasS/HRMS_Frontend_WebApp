import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Stack, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import LogoutIcon from "@mui/icons-material/Logout";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip } from "../ui";

export default function OffboardingList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({ employeeId: "", resignationDate: "", expectedLastDay: "", reason: "", noticePeriodDays: 60 });

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiGet(endpoints.offboarding.list);
      setItems(res.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.employeeId || !form.resignationDate) return toast.error("Employee ID and resignation date required");
    try {
      await apiPost(endpoints.offboarding.create, form);
      toast.success("Offboarding initiated");
      setOpen(false);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "employeeName", label: "Employee", render: (r) => <Box><Typography fontWeight={500}>{r.employeeName}</Typography><Typography variant="caption" color="text.secondary">{r.employeeId}</Typography></Box>, searchValue: (r) => `${r.employeeName} ${r.employeeId}` },
    { field: "resignationDate", label: "Resigned", render: (r) => new Date(r.resignationDate).toLocaleDateString() },
    { field: "expectedLastDay", label: "Last Day", render: (r) => r.expectedLastDay ? new Date(r.expectedLastDay).toLocaleDateString() : "—" },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { field: "fnf.status", label: "F&F", render: (r) => <StatusChip status={r.fnf?.status || "draft"} /> },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="Offboarding"
        subtitle="Manage resignations, clearance, and full-and-final settlements"
        icon={<LogoutIcon />}
        actions={[<Button key="new" variant="contained" color="warning" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Initiate Offboarding</Button>]}
      />

      <DataTable
        rows={items}
        columns={columns}
        loading={loading}
        onRowClick={(r) => navigate(`/offboarding/${r._id}`)}
        filters={[{ key: "status", label: "Status", field: "status", options: ["initiated", "notice_period", "clearance_pending", "completed", "cancelled"].map((s) => ({ value: s, label: s })) }]}
        emptyTitle="No active offboardings"
        emptyDescription="Initiate an offboarding when an employee resigns"
        exportFilename="offboarding.csv"
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Initiate Offboarding</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Employee ID" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="date" label="Resignation Date" InputLabelProps={{ shrink: true }} value={form.resignationDate} onChange={(e) => setForm({ ...form, resignationDate: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="date" label="Expected Last Day" InputLabelProps={{ shrink: true }} value={form.expectedLastDay} onChange={(e) => setForm({ ...form, expectedLastDay: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="number" label="Notice Period (days)" value={form.noticePeriodDays} onChange={(e) => setForm({ ...form, noticePeriodDays: Number(e.target.value) })} /></Grid>
            <Grid item xs={12}><TextField size="small" fullWidth multiline rows={2} label="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" color="warning" onClick={create}>Initiate</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
