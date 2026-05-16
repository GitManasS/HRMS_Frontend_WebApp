import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Button, Card, CardContent, Chip, Checkbox, Divider, LinearProgress, MenuItem, Paper, Select, Stack, TextField, Typography } from "@mui/material";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";

const STATUS = ["pending", "in_progress", "completed", "skipped"];

export default function OnboardingDetail() {
  const { id } = useParams();
  const [doc, setDoc] = useState(null);

  const load = async () => {
    try {
      const res = await api.get(`/api/onboarding/${id}`);
      setDoc(res.data.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  useEffect(() => { load(); }, [id]);

  const updateTask = async (taskId, patch) => {
    try {
      const res = await api.patch(`/api/onboarding/${id}/tasks/${taskId}`, patch);
      setDoc(res.data.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const complete = async () => {
    try {
      const res = await api.post(`/api/onboarding/${id}/complete`);
      setDoc(res.data.data);
      toast.success("Onboarding marked complete");
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const generatePreJoiningLink = async () => {
    try {
      const res = await api.post(`/api/onboarding/${id}/pre-joining-link`);
      const link = res.data?.data?.link;
      await navigator.clipboard.writeText(link);
      toast.success(`Pre-joining link copied to clipboard (expires ${new Date(res.data.data.expiresAt).toLocaleDateString()})`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (!doc) return <Box p={4}>Loading...</Box>;

  return (
    <Box p={3}>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h5">{doc.employeeName}</Typography>
            <Typography color="text.secondary">{doc.employeeId} • Start: {new Date(doc.startDate).toLocaleDateString()}</Typography>
          </Box>
          <Box textAlign="right">
            <Chip label={doc.status} sx={{ mb: 1 }} />
            <Typography variant="h6">{doc.completionPercent}%</Typography>
            <LinearProgress sx={{ width: 200 }} variant="determinate" value={doc.completionPercent} />
            <Button size="small" variant="outlined" sx={{ mt: 1 }} onClick={generatePreJoiningLink}>
              {doc.preJoiningToken ? "Copy new pre-joining link" : "Generate pre-joining link"}
            </Button>
          </Box>
        </Stack>
      </Paper>

      <Typography variant="h6" gutterBottom>Checklist</Typography>
      {doc.tasks.map((t) => (
        <Card key={t._id} sx={{ mb: 1 }}>
          <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Checkbox checked={t.status === "completed"} onChange={(e) => updateTask(t._id, { status: e.target.checked ? "completed" : "pending" })} />
            <Box flex={1}>
              <Typography>{t.title} {t.required && <Chip size="small" label="required" color="warning" sx={{ ml: 1 }} />}</Typography>
              {t.description && <Typography variant="caption" color="text.secondary">{t.description}</Typography>}
            </Box>
            <Chip label={t.category} size="small" variant="outlined" />
            <Select size="small" value={t.status} onChange={(e) => updateTask(t._id, { status: e.target.value })}>
              {STATUS.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </CardContent>
        </Card>
      ))}

      <Divider sx={{ my: 3 }} />
      <Button variant="contained" color="success" onClick={complete} disabled={doc.status === "completed"}>Mark Onboarding Complete</Button>
    </Box>
  );
}
