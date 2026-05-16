import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardActions, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Radio, RadioGroup, FormControlLabel, Rating, Stack, TextField, Typography } from "@mui/material";
import PollIcon from "@mui/icons-material/Poll";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState } from "../ui";

export default function SurveysList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/engagement/surveys/active");
      setRows(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    try {
      const payload = { answers: Object.entries(answers).map(([qid, value]) => ({ questionId: qid, value })) };
      await api.post(`/api/engagement/surveys/${selected._id}/respond`, payload);
      toast.success("Thank you for your feedback!");
      setSelected(null); setAnswers({}); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const renderInput = (q) => {
    const val = answers[q._id];
    if (q.type === "rating") {
      return <Rating value={val || 0} max={q.scale || 5} onChange={(_, v) => setAnswers({ ...answers, [q._id]: v })} />;
    }
    if (q.type === "nps") {
      return (
        <Stack direction="row" spacing={0.5} flexWrap="wrap">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <Chip key={n} label={n} onClick={() => setAnswers({ ...answers, [q._id]: n })} color={val === n ? "primary" : "default"} />
          ))}
        </Stack>
      );
    }
    if (q.type === "yes_no") {
      return (
        <RadioGroup row value={val || ""} onChange={(e) => setAnswers({ ...answers, [q._id]: e.target.value })}>
          <FormControlLabel value="yes" control={<Radio />} label="Yes" />
          <FormControlLabel value="no" control={<Radio />} label="No" />
        </RadioGroup>
      );
    }
    if (q.type === "single_choice" || q.type === "multiple_choice") {
      return (
        <Stack spacing={0.5}>
          {q.options?.map((opt) => (
            <FormControlLabel key={opt} control={<Radio checked={val === opt} onClick={() => setAnswers({ ...answers, [q._id]: opt })} />} label={opt} />
          ))}
        </Stack>
      );
    }
    return <TextField size="small" fullWidth multiline rows={3} value={val || ""} onChange={(e) => setAnswers({ ...answers, [q._id]: e.target.value })} />;
  };

  return (
    <Box p={3}>
      <PageHeader title="Surveys & Polls" subtitle="Your voice matters — respond to active surveys" icon={<PollIcon />} />

      <Grid container spacing={2}>
        {loading ? <Grid item xs={12}>Loading...</Grid>
          : rows.length === 0 ? <Grid item xs={12}><EmptyState title="No active surveys" description="Check back soon for new pulse surveys" /></Grid>
          : rows.map((s) => (
            <Grid item xs={12} sm={6} md={4} key={s._id}>
              <Card sx={{ height: "100%", borderTop: 4, borderColor: s.responded ? "success.main" : "primary.main" }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                    <Chip size="small" label={s.type} />
                    {s.anonymous && <Chip size="small" label="Anonymous" variant="outlined" />}
                  </Stack>
                  <Typography variant="h6">{s.title}</Typography>
                  <Typography variant="body2" color="text.secondary" mt={1}>{s.description}</Typography>
                  <Typography variant="caption" color="text.disabled" display="block" mt={2}>{s.questions?.length || 0} questions</Typography>
                </CardContent>
                <CardActions>
                  {s.responded
                    ? <Chip size="small" label="✓ Responded" color="success" />
                    : <Button variant="contained" size="small" onClick={() => { setSelected(s); setAnswers({}); }}>Take Survey</Button>}
                </CardActions>
              </Card>
            </Grid>
          ))}
      </Grid>

      <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth maxWidth="md">
        <DialogTitle>
          {selected?.title}
          {selected?.anonymous && <Typography variant="caption" display="block" color="text.secondary">Your response is anonymous</Typography>}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ pt: 1 }}>
            {selected?.questions?.map((q, idx) => (
              <Box key={q._id}>
                <Typography variant="subtitle2" gutterBottom>
                  {idx + 1}. {q.text} {q.required && <Typography component="span" color="error">*</Typography>}
                </Typography>
                {renderInput(q)}
              </Box>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button variant="contained" onClick={submit}>Submit Response</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
