import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Paper, Stack, Switch, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography, FormControlLabel } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";

export default function LeaveTypesConfig() {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm());

  function defaultForm() {
    return {
      name: "",
      code: "",
      annualAllowance: 12,
      carryForwardEnabled: false,
      carryForwardMaxDays: 0,
      encashmentEnabled: false,
      requiresApproval: true,
      minNoticeDays: 0,
      maxConsecutiveDays: 30,
      halfDayAllowed: true,
      isPaid: true,
      gender: "all",
      active: true,
    };
  }

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.leave.types);
      setTypes(res.data?.data || res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      if (editing) {
        await api.put(endpoints.leave.typeById(editing), form);
        toast.success("Leave type updated");
      } else {
        await api.post(endpoints.leave.types, form);
        toast.success("Leave type added");
      }
      setOpen(false); setEditing(null); setForm(defaultForm());
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this leave type?")) return;
    try {
      await api.delete(endpoints.leave.typeById(id));
      toast.success("Deleted");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const openEdit = (t) => { setEditing(t._id); setForm({ ...defaultForm(), ...t }); setOpen(true); };

  return (
    <Box p={3}>
      <Stack direction="row" justifyContent="space-between" mb={2}>
        <Typography variant="h4">Leave Types Configuration</Typography>
        <Button variant="contained" onClick={() => { setEditing(null); setForm(defaultForm()); setOpen(true); }}>Add Leave Type</Button>
      </Stack>
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Code</TableCell>
              <TableCell align="right">Annual</TableCell>
              <TableCell>Carry Forward</TableCell>
              <TableCell>Encashable</TableCell>
              <TableCell>Paid</TableCell>
              <TableCell>Active</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? <TableRow><TableCell colSpan={8}>Loading...</TableCell></TableRow>
              : types.length === 0 ? <TableRow><TableCell colSpan={8}>No leave types configured</TableCell></TableRow>
              : types.map((t) => (
                <TableRow key={t._id}>
                  <TableCell>{t.name}</TableCell>
                  <TableCell>{t.code}</TableCell>
                  <TableCell align="right">{t.annualAllowance}</TableCell>
                  <TableCell>{t.carryForwardEnabled ? `Up to ${t.carryForwardMaxDays}` : "—"}</TableCell>
                  <TableCell>{t.encashmentEnabled ? "Yes" : "—"}</TableCell>
                  <TableCell>{t.isPaid ? "Yes" : "No"}</TableCell>
                  <TableCell>{t.active ? "Yes" : "No"}</TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => openEdit(t)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => remove(t._id)}><DeleteIcon fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{editing ? "Edit" : "Add"} Leave Type</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></Grid>
            <Grid item xs={6} sm={4}><TextField fullWidth type="number" label="Annual Allowance (days)" value={form.annualAllowance} onChange={(e) => setForm({ ...form, annualAllowance: Number(e.target.value) })} /></Grid>
            <Grid item xs={6} sm={4}><TextField fullWidth type="number" label="Min Notice (days)" value={form.minNoticeDays} onChange={(e) => setForm({ ...form, minNoticeDays: Number(e.target.value) })} /></Grid>
            <Grid item xs={6} sm={4}><TextField fullWidth type="number" label="Max Consecutive" value={form.maxConsecutiveDays} onChange={(e) => setForm({ ...form, maxConsecutiveDays: Number(e.target.value) })} /></Grid>
            <Grid item xs={6} sm={4}><FormControlLabel control={<Switch checked={form.carryForwardEnabled} onChange={(e) => setForm({ ...form, carryForwardEnabled: e.target.checked })} />} label="Carry Forward" /></Grid>
            <Grid item xs={6} sm={4}><TextField fullWidth type="number" label="Max Carry Forward" value={form.carryForwardMaxDays} onChange={(e) => setForm({ ...form, carryForwardMaxDays: Number(e.target.value) })} disabled={!form.carryForwardEnabled} /></Grid>
            <Grid item xs={6} sm={4}><FormControlLabel control={<Switch checked={form.encashmentEnabled} onChange={(e) => setForm({ ...form, encashmentEnabled: e.target.checked })} />} label="Encashable" /></Grid>
            <Grid item xs={6} sm={3}><FormControlLabel control={<Switch checked={form.halfDayAllowed} onChange={(e) => setForm({ ...form, halfDayAllowed: e.target.checked })} />} label="Half Day" /></Grid>
            <Grid item xs={6} sm={3}><FormControlLabel control={<Switch checked={form.isPaid} onChange={(e) => setForm({ ...form, isPaid: e.target.checked })} />} label="Paid" /></Grid>
            <Grid item xs={6} sm={3}><FormControlLabel control={<Switch checked={form.requiresApproval} onChange={(e) => setForm({ ...form, requiresApproval: e.target.checked })} />} label="Approval Required" /></Grid>
            <Grid item xs={6} sm={3}><FormControlLabel control={<Switch checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />} label="Active" /></Grid>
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
