import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, MenuItem, Stack, TextField, Typography } from "@mui/material";
import HandshakeIcon from "@mui/icons-material/Handshake";
import AddIcon from "@mui/icons-material/Add";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, StatusChip, EmptyState } from "../ui";

const MOODS = [{ v: "great", l: "😄 Great" }, { v: "good", l: "🙂 Good" }, { v: "neutral", l: "😐 Neutral" }, { v: "low", l: "😕 Low" }, { v: "struggling", l: "😟 Struggling" }];

export default function CheckIns() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ employeeId: "", type: "weekly", scheduledFor: "", agenda: [""] });

  const load = async () => {
    try {
      const res = await api.get("/api/performance/check-ins");
      setItems(res.data.data || []);
      if (res.data.data?.[0] && !selected) setSelected(res.data.data[0]);
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.employeeId || !form.scheduledFor) return toast.error("Employee and date required");
    try {
      await api.post("/api/performance/check-ins", { ...form, agenda: form.agenda.filter(Boolean) });
      toast.success("Check-in scheduled");
      setOpen(false); setForm({ employeeId: "", type: "weekly", scheduledFor: "", agenda: [""] });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const update = async (patch) => {
    try {
      const res = await api.patch(`/api/performance/check-ins/${selected._id}`, patch);
      setSelected(res.data.data);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <PageHeader title="Check-ins & 1-on-1s" subtitle="Weekly syncs between managers and their team" icon={<HandshakeIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Schedule Check-in</Button>]} />

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          {items.length === 0 ? <EmptyState title="No check-ins yet" description="Schedule your first 1-on-1" />
            : items.map((c) => (
              <Card key={c._id} sx={{ mb: 1, cursor: "pointer", borderLeft: 3, borderColor: c.status === "completed" ? "success.main" : "warning.main" }} onClick={() => setSelected(c)}>
                <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="subtitle2">{c.employeeId}</Typography>
                    <StatusChip status={c.status} />
                  </Stack>
                  <Typography variant="caption" color="text.secondary">{new Date(c.scheduledFor).toLocaleDateString()} • {c.type}</Typography>
                </CardContent>
              </Card>
            ))}
        </Grid>
        <Grid item xs={12} md={8}>
          {selected ? (
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between">
                  <Box>
                    <Typography variant="h6">Check-in with {selected.employeeId}</Typography>
                    <Typography color="text.secondary">{new Date(selected.scheduledFor).toLocaleString()}</Typography>
                  </Box>
                  <TextField select size="small" label="Status" value={selected.status} onChange={(e) => update({ status: e.target.value })} sx={{ minWidth: 140 }}>
                    <MenuItem value="scheduled">Scheduled</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="skipped">Skipped</MenuItem>
                  </TextField>
                </Stack>
                <Divider sx={{ my: 2 }} />
                <Stack spacing={2}>
                  <TextField label="What went well" multiline rows={2} fullWidth size="small" value={selected.whatWentWell || ""} onBlur={(e) => update({ whatWentWell: e.target.value })} onChange={(e) => setSelected({ ...selected, whatWentWell: e.target.value })} />
                  <TextField label="What could be better" multiline rows={2} fullWidth size="small" value={selected.whatCouldBeBetter || ""} onBlur={(e) => update({ whatCouldBeBetter: e.target.value })} onChange={(e) => setSelected({ ...selected, whatCouldBeBetter: e.target.value })} />
                  <TextField label="Blockers" multiline rows={2} fullWidth size="small" value={selected.blockers || ""} onBlur={(e) => update({ blockers: e.target.value })} onChange={(e) => setSelected({ ...selected, blockers: e.target.value })} />
                  <TextField label="Priorities for next week" multiline rows={2} fullWidth size="small" value={selected.priorities || ""} onBlur={(e) => update({ priorities: e.target.value })} onChange={(e) => setSelected({ ...selected, priorities: e.target.value })} />
                  <TextField select label="How are you feeling?" size="small" value={selected.mood || ""} onChange={(e) => update({ mood: e.target.value })}>
                    {MOODS.map((m) => <MenuItem key={m.v} value={m.v}>{m.l}</MenuItem>)}
                  </TextField>
                </Stack>
              </CardContent>
            </Card>
          ) : <Card><CardContent>Select a check-in</CardContent></Card>}
        </Grid>
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Schedule Check-in</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField size="small" fullWidth label="Employee ID" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} />
            <TextField size="small" select fullWidth label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <MenuItem value="weekly">Weekly</MenuItem>
              <MenuItem value="monthly">Monthly</MenuItem>
              <MenuItem value="one_on_one">1-on-1</MenuItem>
              <MenuItem value="ad_hoc">Ad-hoc</MenuItem>
            </TextField>
            <TextField size="small" fullWidth type="datetime-local" label="Scheduled For" InputLabelProps={{ shrink: true }} value={form.scheduledFor} onChange={(e) => setForm({ ...form, scheduledFor: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={create}>Schedule</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
