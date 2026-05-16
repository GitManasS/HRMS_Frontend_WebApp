import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";

const STAGES = ["applied", "screening", "interview", "offer", "hired", "rejected"];
const STAGE_COLORS = { applied: "default", screening: "info", interview: "primary", offer: "warning", hired: "success", rejected: "error" };

export default function CandidatePipeline() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", expectedCtc: "", experience: 0, source: "career_site" });

  const load = async () => {
    try {
      const [jRes, cRes] = await Promise.all([
        api.get(endpoints.recruitment.jobById(jobId)),
        api.get(`${endpoints.recruitment.candidates}?jobId=${jobId}`),
      ]);
      setJob(jRes.data.data);
      setCandidates(cRes.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };
  useEffect(() => { load(); }, [jobId]);

  const addCandidate = async () => {
    try {
      await api.post(endpoints.recruitment.candidates, { ...form, jobId });
      toast.success("Candidate added");
      setOpen(false); setForm({ name: "", email: "", phone: "", expectedCtc: "", experience: 0, source: "career_site" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const moveStage = async (candidateId, stage) => {
    try {
      await api.put(endpoints.recruitment.candidateById(candidateId), { stage });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const grouped = STAGES.reduce((acc, s) => ({ ...acc, [s]: candidates.filter((c) => c.stage === s) }), {});

  return (
    <Box p={3}>
      <Stack direction="row" justifyContent="space-between" mb={2}>
        <Box>
          <Typography variant="h5">{job?.title}</Typography>
          <Typography color="text.secondary">{job?.department} • {job?.location} • {job?.openings} opening(s)</Typography>
        </Box>
        <Button variant="contained" onClick={() => setOpen(true)}>Add Candidate</Button>
      </Stack>

      <Grid container spacing={1} sx={{ overflowX: "auto", flexWrap: "nowrap" }}>
        {STAGES.map((stage) => (
          <Grid item key={stage} sx={{ minWidth: 260 }}>
            <Paper sx={{ p: 1, bgcolor: "grey.50" }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Chip label={stage} size="small" color={STAGE_COLORS[stage]} />
                <Typography variant="caption">{grouped[stage].length}</Typography>
              </Stack>
              {grouped[stage].map((c) => (
                <Card key={c._id} sx={{ mb: 1 }}>
                  <CardContent sx={{ "&:last-child": { pb: 1.5 } }}>
                    <Typography variant="subtitle2">{c.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{c.email}</Typography>
                    {c.expectedCtc && <Typography variant="caption" display="block">Exp CTC: ₹{c.expectedCtc}</Typography>}
                    <Stack direction="row" spacing={0.5} mt={1} flexWrap="wrap">
                      {STAGES.filter((s) => s !== stage).map((s) => (
                        <Button key={s} size="small" variant="outlined" sx={{ fontSize: 10 }} onClick={() => moveStage(c._id, s)}>→ {s}</Button>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Candidate</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth type="number" label="Experience (yrs)" value={form.experience} onChange={(e) => setForm({ ...form, experience: Number(e.target.value) })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth type="number" label="Expected CTC" value={form.expectedCtc} onChange={(e) => setForm({ ...form, expectedCtc: Number(e.target.value) })} /></Grid>
            <Grid item xs={12} sm={6}><TextField select fullWidth label="Source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
              <MenuItem value="career_site">Career Site</MenuItem><MenuItem value="referral">Referral</MenuItem><MenuItem value="job_board">Job Board</MenuItem><MenuItem value="linkedin">LinkedIn</MenuItem><MenuItem value="agency">Agency</MenuItem><MenuItem value="direct">Direct</MenuItem>
            </TextField></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={addCandidate}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
