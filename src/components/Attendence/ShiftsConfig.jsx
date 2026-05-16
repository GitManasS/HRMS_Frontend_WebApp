import React, { useEffect, useState } from "react";
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Stack, Switch, FormControlLabel, TextField } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, useConfirm, StatusChip } from "../ui";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ShiftsConfig() {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(defaultForm());
  const confirm = useConfirm();

  function defaultForm() {
    return {
      name: "", code: "", startTime: "09:00", endTime: "18:00",
      durationMinutes: 540, graceMinutes: 15, breakMinutes: 60, halfDayHours: 4,
      crossesMidnight: false, weeklyOffs: [0, 6], color: "#1E40AF", active: true,
    };
  }

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.attendanceAdv.shifts);
      setShifts(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.name || !form.code) return toast.error("Name and code required");
    try {
      await api.put(endpoints.attendanceAdv.shifts, form);
      toast.success("Shift saved");
      setOpen(false); setForm(defaultForm());
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const remove = async (row) => {
    const ok = await confirm({ title: "Delete shift?", message: row.name, destructive: true });
    if (!ok) return;
    try {
      await api.delete(endpoints.attendanceAdv.shiftById(row._id));
      toast.success("Deleted"); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const toggleDay = (day) => {
    const next = new Set(form.weeklyOffs);
    if (next.has(day)) next.delete(day); else next.add(day);
    setForm({ ...form, weeklyOffs: Array.from(next).sort() });
  };

  const columns = [
    { field: "name", label: "Name" },
    { field: "code", label: "Code", render: (r) => <Chip size="small" label={r.code} /> },
    { field: "startTime", label: "Start" },
    { field: "endTime", label: "End" },
    { field: "breakMinutes", label: "Break (min)" },
    { field: "weeklyOffs", label: "Weekly Offs", render: (r) => (r.weeklyOffs || []).map((d) => DAYS[d]).join(", ") || "—" },
    { field: "active", label: "Status", render: (r) => <StatusChip status={r.active ? "active" : "inactive"} /> },
    {
      label: "Actions", sortable: false, exportable: false,
      render: (r) => (
        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); setForm({ ...defaultForm(), ...r }); setOpen(true); }}><EditIcon fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); remove(r); }}><DeleteIcon fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Shift Configuration" subtitle="Define work shifts, timings, weekly offs, and grace period" icon={<AccessTimeIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => { setForm(defaultForm()); setOpen(true); }}>Add Shift</Button>]} />

      <DataTable rows={shifts} columns={columns} loading={loading}
        emptyTitle="No shifts configured" emptyDescription="Create your first shift to start assigning to employees"
        emptyCTA={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Add Shift</Button>}
        exportFilename="shifts.csv" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{form._id ? "Edit" : "New"} Shift</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="time" label="Start" InputLabelProps={{ shrink: true }} value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="time" label="End" InputLabelProps={{ shrink: true }} value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="number" label="Grace (min)" value={form.graceMinutes} onChange={(e) => setForm({ ...form, graceMinutes: Number(e.target.value) })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="number" label="Break (min)" value={form.breakMinutes} onChange={(e) => setForm({ ...form, breakMinutes: Number(e.target.value) })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="number" label="Half-day Hours" value={form.halfDayHours} onChange={(e) => setForm({ ...form, halfDayHours: Number(e.target.value) })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="color" label="Color" InputLabelProps={{ shrink: true }} value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></Grid>
            <Grid item xs={12}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Box sx={{ fontWeight: 500, mr: 2 }}>Weekly Offs:</Box>
                {DAYS.map((d, i) => (
                  <Chip key={i} label={d} clickable color={form.weeklyOffs.includes(i) ? "primary" : "default"} onClick={() => toggleDay(i)} />
                ))}
              </Stack>
            </Grid>
            <Grid item xs={6}><FormControlLabel control={<Switch checked={form.crossesMidnight} onChange={(e) => setForm({ ...form, crossesMidnight: e.target.checked })} />} label="Crosses Midnight (night shift)" /></Grid>
            <Grid item xs={6}><FormControlLabel control={<Switch checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />} label="Active" /></Grid>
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
