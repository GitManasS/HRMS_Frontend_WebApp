import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem, Stack, Switch, FormControlLabel, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import BuildIcon from "@mui/icons-material/Build";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, DataTable, StatusChip, useConfirm } from "../ui";

export default function SurveyBuilder() {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(defaultForm());
  const confirm = useConfirm();

  function defaultForm() {
    return { title: "", description: "", type: "pulse", anonymous: true, schedule: "once", questions: [{ text: "", type: "rating", scale: 5, required: true }] };
  }

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/engagement/surveys");
      setSurveys(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.title || !form.questions?.length) return toast.error("Title and at least one question required");
    try {
      await api.put("/api/engagement/surveys", form);
      toast.success("Saved as draft"); setOpen(false); setForm(defaultForm()); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const publish = async (row) => {
    const ok = await confirm({ title: "Publish survey?", message: `"${row.title}" will be visible to employees.`, confirmText: "Publish" });
    if (!ok) return;
    try {
      await api.post(`/api/engagement/surveys/${row._id}/publish`);
      toast.success("Published"); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const addQuestion = () => setForm({ ...form, questions: [...form.questions, { text: "", type: "rating", scale: 5, required: true }] });
  const updateQ = (idx, patch) => {
    const qs = [...form.questions]; qs[idx] = { ...qs[idx], ...patch };
    setForm({ ...form, questions: qs });
  };
  const removeQ = (idx) => setForm({ ...form, questions: form.questions.filter((_, i) => i !== idx) });

  const columns = [
    { field: "title", label: "Title" },
    { field: "type", label: "Type", render: (r) => <Chip size="small" label={r.type} /> },
    { field: "anonymous", label: "Anonymous", render: (r) => r.anonymous ? "Yes" : "No" },
    { field: "schedule", label: "Schedule" },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { field: "questions", label: "Questions", align: "right", render: (r) => r.questions?.length || 0 },
    {
      label: "Action", sortable: false, exportable: false,
      render: (r) => r.status === "draft" ? <Button size="small" onClick={(e) => { e.stopPropagation(); publish(r); }}>Publish</Button> : null,
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Survey Builder" subtitle="Design pulse, eNPS, and engagement surveys" icon={<BuildIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => { setForm(defaultForm()); setOpen(true); }}>New Survey</Button>]} />

      <DataTable rows={surveys} columns={columns} loading={loading} exportFilename="surveys.csv"
        emptyTitle="No surveys yet" emptyDescription="Create your first pulse or eNPS survey" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>New Survey</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField size="small" fullWidth label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <TextField size="small" fullWidth multiline rows={2} label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <Grid container spacing={2}>
              <Grid item xs={6}><TextField size="small" select fullWidth label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {["pulse", "enps", "engagement", "exit", "onboarding_feedback", "custom"].map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField></Grid>
              <Grid item xs={6}><TextField size="small" select fullWidth label="Schedule" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })}>
                {["once", "weekly", "biweekly", "monthly", "quarterly"].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField></Grid>
            </Grid>
            <FormControlLabel control={<Switch checked={form.anonymous} onChange={(e) => setForm({ ...form, anonymous: e.target.checked })} />} label="Anonymous responses" />

            <Typography variant="subtitle2">Questions</Typography>
            {form.questions.map((q, idx) => (
              <Card key={idx} variant="outlined">
                <CardContent>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="caption" color="text.secondary">Q{idx + 1}</Typography>
                    <IconButton size="small" onClick={() => removeQ(idx)}><DeleteIcon fontSize="small" /></IconButton>
                  </Stack>
                  <TextField size="small" fullWidth label="Question" value={q.text} onChange={(e) => updateQ(idx, { text: e.target.value })} sx={{ mb: 1 }} />
                  <Grid container spacing={1}>
                    <Grid item xs={6}><TextField size="small" select fullWidth label="Type" value={q.type} onChange={(e) => updateQ(idx, { type: e.target.value })}>
                      {["rating", "nps", "multiple_choice", "single_choice", "text", "yes_no"].map((t) => <MenuItem key={t} value={t}>{t.replace("_", " ")}</MenuItem>)}
                    </TextField></Grid>
                    {q.type === "rating" && <Grid item xs={6}><TextField size="small" fullWidth type="number" label="Scale" value={q.scale} onChange={(e) => updateQ(idx, { scale: Number(e.target.value) })} /></Grid>}
                    {["multiple_choice", "single_choice"].includes(q.type) && (
                      <Grid item xs={12}><TextField size="small" fullWidth label="Options (comma-separated)" value={(q.options || []).join(", ")} onChange={(e) => updateQ(idx, { options: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} /></Grid>
                    )}
                    <Grid item xs={6}><FormControlLabel control={<Switch checked={q.required} onChange={(e) => updateQ(idx, { required: e.target.checked })} />} label="Required" /></Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
            <Button startIcon={<AddIcon />} onClick={addQuestion}>Add Question</Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save as Draft</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
