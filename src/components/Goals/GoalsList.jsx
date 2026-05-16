import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, LinearProgress, MenuItem, Stack, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";

const statusColor = { draft: "default", active: "primary", paused: "warning", completed: "success", cancelled: "error" };

export default function GoalsList() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", cycle: `Q${Math.ceil((new Date().getMonth() + 1) / 3)} ${new Date().getFullYear()}`, keyResults: [{ title: "", targetValue: 0, weight: 1 }] });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.goals.list);
      setGoals(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    try {
      await api.post(endpoints.goals.list, { ...form, status: "active" });
      toast.success("Goal created");
      setOpen(false);
      setForm({ title: "", description: "", cycle: form.cycle, keyResults: [{ title: "", targetValue: 0, weight: 1 }] });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const updateKRProgress = async (goalId, keyResultId, progressPercent) => {
    try {
      await api.patch(endpoints.goals.updateProgress(goalId), { keyResultId, progressPercent });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <Stack direction="row" justifyContent="space-between" mb={2}>
        <Typography component="h1" variant="h4">Goals & OKRs</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>New Goal</Button>
      </Stack>

      {loading ? <Typography>Loading...</Typography>
        : goals.length === 0 ? <Typography color="text.secondary">No goals set yet</Typography>
        : goals.map((g) => (
          <Card key={g._id} sx={{ mb: 2 }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="h6">{g.title}</Typography>
                  <Typography variant="caption" color="text.secondary">{g.cycle} • {g.employeeId}</Typography>
                </Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip size="small" label={g.status} color={statusColor[g.status]} />
                  <Typography variant="h6" color="primary">{g.progressPercent}%</Typography>
                </Stack>
              </Stack>
              <LinearProgress
                sx={{ my: 1 }}
                variant="determinate"
                value={g.progressPercent}
                aria-label={`${g.title} progress ${g.progressPercent}%`}
              />
              <Typography variant="body2" color="text.secondary" mb={2}>{g.description}</Typography>
              {g.keyResults.map((kr) => (
                <Box key={kr._id} sx={{ pl: 2, mb: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2">• {kr.title}</Typography>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <TextField
                        size="small"
                        type="number"
                        value={kr.progressPercent}
                        inputProps={{ min: 0, max: 100, "aria-label": `Progress % for key result: ${kr.title}` }}
                        sx={{ width: 80 }}
                        onChange={(e) => updateKRProgress(g._id, kr._id, Number(e.target.value))}
                      />
                      <Typography variant="caption">%</Typography>
                    </Stack>
                  </Stack>
                </Box>
              ))}
            </CardContent>
          </Card>
        ))}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>New Goal</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12}><TextField fullWidth label="Goal Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField fullWidth multiline rows={2} label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField fullWidth label="Cycle" value={form.cycle} onChange={(e) => setForm({ ...form, cycle: e.target.value })} /></Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2">Key Results</Typography>
              {form.keyResults.map((kr, idx) => (
                <Stack key={idx} direction="row" spacing={1} mb={1} alignItems="center">
                  <TextField fullWidth size="small" label="Title" value={kr.title} onChange={(e) => {
                    const next = [...form.keyResults]; next[idx].title = e.target.value; setForm({ ...form, keyResults: next });
                  }} />
                  <TextField size="small" type="number" label="Target" value={kr.targetValue} sx={{ width: 100 }} onChange={(e) => {
                    const next = [...form.keyResults]; next[idx].targetValue = Number(e.target.value); setForm({ ...form, keyResults: next });
                  }} />
                  <TextField size="small" type="number" label="Weight" value={kr.weight} sx={{ width: 80 }} onChange={(e) => {
                    const next = [...form.keyResults]; next[idx].weight = Number(e.target.value); setForm({ ...form, keyResults: next });
                  }} />
                  <IconButton onClick={() => setForm({ ...form, keyResults: form.keyResults.filter((_, i) => i !== idx) })}><DeleteIcon /></IconButton>
                </Stack>
              ))}
              <Button startIcon={<AddIcon />} onClick={() => setForm({ ...form, keyResults: [...form.keyResults, { title: "", targetValue: 0, weight: 1 }] })}>Add Key Result</Button>
            </Grid>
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
