import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Button, Divider, Grid, MenuItem, Rating, Stack, TextField, Typography } from "@mui/material";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, SectionCard, StatusChip } from "../ui";
import { useAuth } from "../../context/AuthContext";

export default function TicketDetail() {
  const { id } = useParams();
  const { user, hasRole } = useAuth();
  const [t, setT] = useState(null);
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(0);

  const load = async () => {
    try {
      const res = await api.get(`/api/helpdesk/tickets/${id}`);
      setT(res.data.data);
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };
  useEffect(() => { load(); }, [id]);

  const update = async (patch) => {
    try { const res = await api.patch(`/api/helpdesk/tickets/${id}`, patch); setT(res.data.data); toast.success("Updated"); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const addComment = async () => {
    if (!comment) return;
    try {
      const res = await api.post(`/api/helpdesk/tickets/${id}/comments`, { message: comment });
      setT(res.data.data); setComment(""); toast.success("Comment added");
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const rate = async () => {
    try {
      await api.post(`/api/helpdesk/tickets/${id}/rate`, { rating });
      toast.success("Thanks for your feedback!");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  if (!t) return <Box p={4}>Loading...</Box>;
  const isRaiser = t.raisedBy === user?.employeeid;
  const canManage = hasRole("admin", "hr") || t.assignedTo === user?.employeeid;

  return (
    <Box p={3}>
      <PageHeader title={t.ticketNumber} subtitle={t.subject} icon={<SupportAgentIcon />}
        actions={[<StatusChip key="st" status={t.status} />, <StatusChip key="pr" status={t.priority} />]} />

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <SectionCard title="Description">
            <Typography sx={{ whiteSpace: "pre-wrap" }}>{t.description}</Typography>
          </SectionCard>

          <Box mt={2}>
            <SectionCard title="Conversation">
              <Stack spacing={2}>
                {t.comments?.map((c) => (
                  <Box key={c._id || c.createdAt} sx={{ p: 1.5, bgcolor: c.internal ? "warning.lighter" : "background.default", borderRadius: 1 }}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="subtitle2">{c.name || c.employeeId}</Typography>
                      <Typography variant="caption" color="text.secondary">{new Date(c.createdAt).toLocaleString()}</Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", mt: 0.5 }}>{c.message}</Typography>
                    {c.internal && <Typography variant="caption" color="warning.main">Internal note</Typography>}
                  </Box>
                ))}
                {(!t.comments || t.comments.length === 0) && <Typography variant="body2" color="text.secondary">No comments yet</Typography>}
                <Divider />
                <TextField fullWidth multiline rows={3} size="small" placeholder="Add a comment..." value={comment} onChange={(e) => setComment(e.target.value)} />
                <Button variant="contained" onClick={addComment} disabled={!comment}>Add Comment</Button>
              </Stack>
            </SectionCard>
          </Box>
        </Grid>

        <Grid item xs={12} md={4}>
          <SectionCard title="Details">
            <Stack spacing={1.5}>
              <Box><Typography variant="caption" color="text.secondary">Raised by</Typography><Typography>{t.raisedByName} ({t.raisedBy})</Typography></Box>
              <Box><Typography variant="caption" color="text.secondary">Created</Typography><Typography>{new Date(t.createdAt).toLocaleString()}</Typography></Box>
              <Box><Typography variant="caption" color="text.secondary">SLA Due</Typography><Typography>{t.slaDueAt ? new Date(t.slaDueAt).toLocaleString() : "—"}</Typography></Box>
              <Box><Typography variant="caption" color="text.secondary">Category</Typography><StatusChip status={t.category} /></Box>
            </Stack>
          </SectionCard>

          {canManage && (
            <Box mt={2}>
              <SectionCard title="Manage">
                <Stack spacing={2}>
                  <TextField size="small" select fullWidth label="Status" value={t.status} onChange={(e) => update({ status: e.target.value })}>
                    {["open", "in_progress", "waiting", "resolved", "closed"].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </TextField>
                  <TextField size="small" select fullWidth label="Priority" value={t.priority} onChange={(e) => update({ priority: e.target.value })}>
                    {["low", "normal", "high", "urgent"].map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                  </TextField>
                  <TextField size="small" fullWidth label="Assign to (Employee ID)" value={t.assignedTo || ""} onBlur={(e) => update({ assignedTo: e.target.value })} onChange={(e) => setT({ ...t, assignedTo: e.target.value })} />
                </Stack>
              </SectionCard>
            </Box>
          )}

          {isRaiser && t.status === "resolved" && !t.satisfaction && (
            <Box mt={2}>
              <SectionCard title="Rate this resolution">
                <Stack spacing={1} alignItems="flex-start">
                  <Rating value={rating} onChange={(_, v) => setRating(v)} />
                  <Button size="small" variant="contained" onClick={rate} disabled={!rating}>Submit Rating</Button>
                </Stack>
              </SectionCard>
            </Box>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
