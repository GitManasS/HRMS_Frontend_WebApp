import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Stack, TextField, Typography } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AddIcon from "@mui/icons-material/Add";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, Money } from "../ui";

function defaultForm() {
  return { workDate: "", startTime: "18:00", endTime: "21:00", reason: "" };
}

export default function OvertimeRequestNew() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(defaultForm());
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.overtime.myRequests);
      setRows(res.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const runPreview = async () => {
    if (!form.workDate || !form.startTime || !form.endTime) return;
    setPreviewing(true);
    try {
      const res = await api.post(endpoints.overtime.preview, form);
      setPreview(res.data.data);
    } catch (err) { setPreview(null); } finally { setPreviewing(false); }
  };

  useEffect(() => { if (open) runPreview(); /* eslint-disable-line */ }, [form.workDate, form.startTime, form.endTime]);

  const submit = async () => {
    if (!form.workDate || !form.reason) return toast.error("Date and reason required");
    if (preview && !preview.ok) return toast.error(preview.capErrors.join(". "));
    try {
      await api.post(endpoints.overtime.submit, form);
      toast.success("Overtime request submitted");
      setOpen(false); setForm(defaultForm()); setPreview(null);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "workDate", label: "Date", render: (r) => new Date(r.workDate).toLocaleDateString() },
    { field: "startTime", label: "Start" },
    { field: "endTime", label: "End" },
    { field: "totalHours", label: "Hours", align: "right" },
    { field: "dayType", label: "Day Type", render: (r) => <Chip size="small" label={r.dayType || "—"} variant="outlined" /> },
    { field: "multiplier", label: "×", align: "right", render: (r) => `${r.multiplier || 1.5}×` },
    { field: "computedPay", label: "Pay", align: "right", render: (r) => <Money amount={r.computedPay || 0} digits={0} /> },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { field: "paidInMonth", label: "Paid In", render: (r) => r.paidInMonth || "—" },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="My Overtime"
        subtitle="Log and track your overtime requests"
        icon={<AccessTimeIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => { setForm(defaultForm()); setOpen(true); }}>Log Overtime</Button>]}
      />

      <DataTable
        rows={rows}
        columns={columns}
        loading={loading}
        filters={[{ key: "status", label: "Status", field: "status", options: ["pending", "approved", "rejected", "cancelled"].map((s) => ({ value: s, label: s })) }]}
        emptyTitle="No overtime logged"
        emptyDescription="Log extra hours worked for manager approval"
        exportFilename="my-overtime.csv"
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Log Overtime</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField type="date" label="Work Date" size="small" InputLabelProps={{ shrink: true }} value={form.workDate} onChange={(e) => setForm({ ...form, workDate: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField fullWidth size="small" type="time" label="Start Time" InputLabelProps={{ shrink: true }} value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
              <TextField fullWidth size="small" type="time" label="End Time" InputLabelProps={{ shrink: true }} value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
            </Stack>
            <TextField size="small" fullWidth multiline rows={3} label="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />

            {previewing && <Typography variant="caption" color="text.secondary">Calculating…</Typography>}
            {preview && (
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" gutterBottom>Preview</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Hours</Typography><Typography>{preview.totalHours}</Typography></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Day Type</Typography><Chip size="small" label={preview.dayType} /></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Multiplier</Typography><Typography>{preview.multiplier}×</Typography></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Hourly Rate</Typography><Money amount={preview.hourRate} digits={2} /></Grid>
                    <Grid item xs={12}>
                      <Typography variant="caption" color="text.secondary">Computed Pay</Typography>
                      <Typography variant="h5" color="primary"><Money amount={preview.computedPay} digits={0} /></Typography>
                    </Grid>
                  </Grid>
                  {preview.capErrors?.length > 0 && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                      {preview.capErrors.map((e, i) => <div key={i}>{e}</div>)}
                    </Alert>
                  )}
                </CardContent>
              </Card>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submit} disabled={preview && !preview.ok}>Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
