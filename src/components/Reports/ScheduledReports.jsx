import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, IconButton, MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import ScheduleIcon from "@mui/icons-material/Schedule";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import DownloadIcon from "@mui/icons-material/Download";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState, useConfirm } from "../ui";

const REPORT_TYPES = ["attendance", "leave", "payroll", "attrition", "dei", "headcount", "custom"];
const FREQUENCIES = ["daily", "weekly", "monthly", "quarterly"];
const FORMATS = ["csv", "pdf", "xlsx"];

export default function ScheduledReports() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(null);
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try { const res = await api.get(endpoints.reports.schedules); setRows(res.data?.data || []); }
    catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      const body = { ...dialog };
      if (typeof body.recipients === "string") body.recipients = body.recipients.split(",").map((s) => s.trim()).filter(Boolean);
      await api.post(endpoints.reports.schedules, body);
      toast.success("Schedule saved");
      setDialog(null);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const remove = async (r) => {
    const ok = await confirm({ title: "Delete schedule?", message: r.name, destructive: true });
    if (!ok) return;
    try { await api.delete(endpoints.reports.scheduleById(r._id)); load(); } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const runNow = async (r) => {
    try { await api.post(endpoints.reports.runScheduleNow(r._id)); toast.success("Triggered"); load(); } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const exportNow = async (reportType) => {
    try {
      const url = endpoints.reports.exportReport(reportType);
      window.open(`${url}?format=csv`, "_blank");
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Scheduled Reports"
        subtitle="Automated CSV/PDF delivery to recipients on your chosen cadence"
        icon={<ScheduleIcon />}
        actions={[
          <Button key="new" variant="contained" startIcon={<AddIcon />}
            onClick={() => setDialog({
              name: "", reportType: "attendance", frequency: "weekly",
              dayOfWeek: 1, hour: 8, format: "csv", recipients: "", active: true,
            })}>
            New schedule
          </Button>,
        ]}
      />

      <Alert severity="info" sx={{ mb: 2 }}>
        Quick exports: {REPORT_TYPES.map((t) => (
          <Button key={t} size="small" startIcon={<DownloadIcon />} onClick={() => exportNow(t === "attendance" ? "attendance-summary" : t === "leave" ? "leave-utilization" : t === "payroll" ? "payroll-summary" : t)} sx={{ mr: 0.5, textTransform: "capitalize" }}>
            {t}
          </Button>
        ))}
      </Alert>

      {loading ? (
        <Typography>Loading…</Typography>
      ) : rows.length === 0 ? (
        <EmptyState title="No scheduled reports" description="Configure a schedule to get reports emailed automatically." />
      ) : (
        <Stack spacing={1}>
          {rows.map((r) => (
            <Card key={r._id} variant="outlined">
              <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="subtitle2"><b>{r.name}</b></Typography>
                    <Chip size="small" label={r.reportType} />
                    <Chip size="small" label={r.frequency} color="primary" variant="outlined" />
                    <Chip size="small" label={r.format?.toUpperCase()} />
                    {!r.active && <Chip size="small" label="Paused" color="warning" />}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Recipients: {(r.recipients || []).join(", ") || "—"}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Next run: {r.nextRunAt ? new Date(r.nextRunAt).toLocaleString() : "—"}
                    {r.lastRunAt && ` · Last: ${new Date(r.lastRunAt).toLocaleDateString()}`}
                  </Typography>
                </Box>
                <IconButton size="small" title="Run now" color="primary" onClick={() => runNow(r)}><PlayArrowIcon fontSize="small" /></IconButton>
                <Button size="small" onClick={() => setDialog({ ...r, recipients: (r.recipients || []).join(", ") })}>Edit</Button>
                <IconButton size="small" color="error" onClick={() => remove(r)}><DeleteIcon fontSize="small" /></IconButton>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog open={!!dialog} onClose={() => setDialog(null)} fullWidth maxWidth="sm">
        <DialogTitle>{dialog?._id ? "Edit" : "New"} scheduled report</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField fullWidth label="Name" value={dialog?.name || ""}
              onChange={(e) => setDialog({ ...dialog, name: e.target.value })} />
            <TextField select fullWidth label="Report type" value={dialog?.reportType || "attendance"}
              onChange={(e) => setDialog({ ...dialog, reportType: e.target.value })}>
              {REPORT_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            <Stack direction="row" spacing={2}>
              <TextField select fullWidth label="Frequency" value={dialog?.frequency || "weekly"}
                onChange={(e) => setDialog({ ...dialog, frequency: e.target.value })}>
                {FREQUENCIES.map((f) => <MenuItem key={f} value={f}>{f}</MenuItem>)}
              </TextField>
              <TextField select fullWidth label="Format" value={dialog?.format || "csv"}
                onChange={(e) => setDialog({ ...dialog, format: e.target.value })}>
                {FORMATS.map((f) => <MenuItem key={f} value={f}>{f.toUpperCase()}</MenuItem>)}
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2}>
              {dialog?.frequency === "weekly" && (
                <TextField select fullWidth label="Day of week" value={dialog?.dayOfWeek ?? 1}
                  onChange={(e) => setDialog({ ...dialog, dayOfWeek: Number(e.target.value) })}>
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => <MenuItem key={i} value={i}>{d}</MenuItem>)}
                </TextField>
              )}
              {dialog?.frequency === "monthly" && (
                <TextField fullWidth type="number" label="Day of month" value={dialog?.dayOfMonth || 1}
                  onChange={(e) => setDialog({ ...dialog, dayOfMonth: Number(e.target.value) })} />
              )}
              <TextField fullWidth type="number" label="Hour (0-23)" value={dialog?.hour || 8}
                onChange={(e) => setDialog({ ...dialog, hour: Number(e.target.value) })} />
            </Stack>
            <TextField fullWidth label="Recipients (comma-separated employee IDs)"
              value={dialog?.recipients || ""}
              onChange={(e) => setDialog({ ...dialog, recipients: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(null)}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
