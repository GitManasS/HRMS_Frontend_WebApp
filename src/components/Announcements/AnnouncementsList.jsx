 import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, Grid, IconButton, MenuItem, Stack, Switch, TextField, Typography } from "@mui/material";
import PushPinIcon from "@mui/icons-material/PushPin";
import ScheduleIcon from "@mui/icons-material/Schedule";
import InsightsIcon from "@mui/icons-material/Insights";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import SendIcon from "@mui/icons-material/Send";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { useAuth } from "../../context/AuthContext";

const priorityColor = { low: "default", normal: "info", high: "warning", urgent: "error" };

export default function AnnouncementsList() {
  const { hasRole, user } = useAuth();
  const myId = user?.employee?.employeeid;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "", body: "", category: "general", priority: "normal", pinned: false,
    expiresAt: "", scheduledPublishAt: "", mustRead: false, pinExpiresAt: "",
  });
  const [commentTarget, setCommentTarget] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [ackReportTarget, setAckReportTarget] = useState(null);
  const [ackReport, setAckReport] = useState(null);

  const postComment = async () => {
    if (!commentText.trim()) return;
    try {
      await api.post(endpoints.announcementsExt.comment(commentTarget._id), { text: commentText });
      toast.success("Comment posted");
      setCommentText("");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const react = async (announcementId, emoji) => {
    try {
      await api.post(endpoints.announcementsExt.react(announcementId), { emoji });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const openAckReport = async (a) => {
    setAckReportTarget(a);
    try {
      const res = await api.get(endpoints.announcementsExt.ackReport(a._id));
      setAckReport(res.data?.data);
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.announcements.list);
      setItems(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    try {
      await api.post(endpoints.announcements.list, form);
      toast.success("Announcement published");
      setOpen(false); setForm({ title: "", body: "", category: "general", priority: "normal", pinned: false, expiresAt: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <Stack direction="row" justifyContent="space-between" mb={2}>
        <Typography component="h1" variant="h4">Announcements</Typography>
        {hasRole("admin", "hr") && <Button variant="contained" onClick={() => setOpen(true)}>Publish</Button>}
      </Stack>

      <Stack spacing={2}>
        {loading ? <Typography>Loading...</Typography>
          : items.length === 0 ? <Typography color="text.secondary">No announcements</Typography>
          : items.map((a) => {
            const myReactions = (a.reactions || []).filter((r) => r.employeeId === myId);
            const reactionCounts = (a.reactions || []).reduce((acc, r) => { acc[r.emoji] = (acc[r.emoji] || 0) + 1; return acc; }, {});
            return (
              <Card key={a._id} sx={{ borderLeft: a.pinned ? "4px solid #F59E0B" : undefined }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="start">
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        {a.pinned && <PushPinIcon fontSize="small" color="warning" />}
                        <Typography variant="h6">{a.title}</Typography>
                        {a.mustRead && <Chip size="small" label="Must read" color="error" />}
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(a.publishedAt).toLocaleString()} • by {a.publishedBy}
                        {a.scheduledPublishAt && new Date(a.scheduledPublishAt) > new Date() &&
                          ` • Scheduled for ${new Date(a.scheduledPublishAt).toLocaleString()}`}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <Chip label={a.category} size="small" />
                      <Chip label={a.priority} size="small" color={priorityColor[a.priority]} />
                    </Stack>
                  </Stack>
                  <Typography sx={{ mt: 1, whiteSpace: "pre-wrap" }}>{a.body}</Typography>

                  <Divider sx={{ my: 1.5 }} />
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    {["👍", "❤️", "🎉", "👀"].map((emoji) => (
                      <Button key={emoji} size="small"
                        variant={myReactions.some((r) => r.emoji === emoji) ? "contained" : "text"}
                        onClick={() => react(a._id, emoji)}
                        sx={{ minWidth: "auto", px: 1 }}>
                        {emoji} {reactionCounts[emoji] || ""}
                      </Button>
                    ))}
                    <Box sx={{ flex: 1 }} />
                    <Button size="small" startIcon={<ChatBubbleOutlineIcon />} onClick={() => setCommentTarget(a)}>
                      {a.comments?.length || 0} comment{a.comments?.length === 1 ? "" : "s"}
                    </Button>
                    {hasRole("admin", "hr") && (
                      <Button size="small" startIcon={<InsightsIcon />} onClick={() => openAckReport(a)}>
                        Ack report
                      </Button>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
      </Stack>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Announcement</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12}><TextField fullWidth label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField fullWidth multiline rows={5} label="Body" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField select fullWidth label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {["general", "hr", "it", "event", "policy", "celebration"].map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField></Grid>
            <Grid item xs={6}><TextField select fullWidth label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {["low", "normal", "high", "urgent"].map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </TextField></Grid>
            <Grid item xs={6}>
              <FormControlLabel control={<Switch checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} />} label="Pinned" />
            </Grid>
            <Grid item xs={6}>
              <FormControlLabel control={<Switch checked={form.mustRead} onChange={(e) => setForm({ ...form, mustRead: e.target.checked })} />} label="Must read (track acknowledgement)" />
            </Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth type="datetime-local" label="Schedule publish (future dates hide until)" InputLabelProps={{ shrink: true }} value={form.scheduledPublishAt} onChange={(e) => setForm({ ...form, scheduledPublishAt: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth type="date" label="Expires" InputLabelProps={{ shrink: true }} value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} /></Grid>
            {form.pinned && (
              <Grid item xs={12} sm={6}><TextField fullWidth type="date" label="Auto-unpin after" InputLabelProps={{ shrink: true }} value={form.pinExpiresAt} onChange={(e) => setForm({ ...form, pinExpiresAt: e.target.value })} /></Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={create} startIcon={form.scheduledPublishAt ? <ScheduleIcon /> : <SendIcon />}>
            {form.scheduledPublishAt ? "Schedule" : "Publish"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Comment dialog */}
      <Dialog open={!!commentTarget} onClose={() => setCommentTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Comments on "{commentTarget?.title}"</DialogTitle>
        <DialogContent>
          <Stack spacing={1} sx={{ mt: 1 }}>
            {(commentTarget?.comments || []).length === 0 && (
              <Typography variant="body2" color="text.secondary">No comments yet.</Typography>
            )}
            {(commentTarget?.comments || []).map((c, i) => (
              <Box key={i} sx={{ p: 1.5, bgcolor: "background.default", borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary"><b>{c.name}</b> · {new Date(c.at).toLocaleString()}</Typography>
                <Typography variant="body2">{c.text}</Typography>
              </Box>
            ))}
            <TextField
              fullWidth multiline rows={2}
              placeholder="Add a comment…"
              value={commentText} onChange={(e) => setCommentText(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCommentTarget(null)}>Close</Button>
          <Button variant="contained" disabled={!commentText.trim()} onClick={postComment}>Post</Button>
        </DialogActions>
      </Dialog>

      {/* Ack report dialog */}
      <Dialog open={!!ackReportTarget} onClose={() => { setAckReportTarget(null); setAckReport(null); }} fullWidth maxWidth="md">
        <DialogTitle>Acknowledgement report: {ackReportTarget?.title}</DialogTitle>
        <DialogContent>
          {!ackReport ? <Typography>Loading…</Typography> : (
            <Box>
              <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                <Chip label={`Target: ${ackReport.target}`} />
                <Chip label={`Read: ${ackReport.read}`} color="success" />
                <Chip label={`Unread: ${ackReport.unread}`} color="warning" />
                <Chip label={`${ackReport.readPercent}% read`} color="primary" />
              </Stack>
              <Typography variant="subtitle2" gutterBottom>Unread ({ackReport.unread})</Typography>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mb: 2 }}>
                {(ackReport.unreadEmployees || []).map((e) => (
                  <Chip key={e.employeeid} size="small" label={`${e.name || e.employeeid}${e.department ? ` · ${e.department}` : ""}`} />
                ))}
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setAckReportTarget(null); setAckReport(null); }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
