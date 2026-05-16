import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, LinearProgress, MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import RateReviewIcon from "@mui/icons-material/RateReview";
import DrawIcon from "@mui/icons-material/Draw";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState, StatusChip } from "../ui";

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ackTarget, setAckTarget] = useState(null);
  const [ackForm, setAckForm] = useState({ signature: "", comments: "" });
  const [nominateOpen, setNominateOpen] = useState(false);
  const [nominateForm, setNominateForm] = useState({ cycleId: "", peerIds: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [rev, cyc] = await Promise.all([
        api.get(endpoints.performance.reviews),
        api.get("/api/performance/cycles"),
      ]);
      setReviews(rev.data?.data || []);
      setCycles((cyc.data?.data || []).filter((c) => c.status === "active"));
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const acknowledge = async () => {
    try {
      await api.post(endpoints.performance.acknowledgeReview(ackTarget._id), ackForm);
      toast.success("Acknowledged and signed");
      setAckTarget(null);
      setAckForm({ signature: "", comments: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const nominate = async () => {
    const ids = nominateForm.peerIds.split(",").map((s) => s.trim()).filter(Boolean);
    if (!nominateForm.cycleId || ids.length === 0) return toast.error("Cycle and at least one peer ID required");
    try {
      await api.post(endpoints.performance.peerNominate, { cycleId: nominateForm.cycleId, peerIds: ids });
      toast.success(`${ids.length} peers nominated — your manager will approve`);
      setNominateOpen(false);
      setNominateForm({ cycleId: "", peerIds: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const myOwnReviews = reviews.filter((r) => r.reviewerType === "manager" || r.reviewerType === "self");
  const peerReviewsToGive = reviews.filter((r) => r.reviewerType === "peer" && r.status !== "submitted" && r.status !== "approved");

  return (
    <Box p={3}>
      <PageHeader
        title="My Reviews"
        subtitle="Your own reviews + peer reviews you owe + 360 nominations"
        icon={<RateReviewIcon />}
        actions={[
          <Button key="nominate" variant="outlined" startIcon={<GroupAddIcon />}
            onClick={() => setNominateOpen(true)} disabled={cycles.length === 0}>
            Nominate peers for 360
          </Button>,
        ]}
      />

      <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Reviews about me</Typography>
      {loading ? (
        <LinearProgress />
      ) : myOwnReviews.length === 0 ? (
        <EmptyState title="No reviews yet" description="Reviews about you will appear here when a cycle is active." />
      ) : (
        <Stack spacing={2}>
          {myOwnReviews.map((r) => {
            const needsAck = r.status === "approved" && !r.employeeAcknowledged;
            return (
              <Card key={r._id} variant="outlined">
                <CardContent>
                  <Stack direction="row" alignItems="flex-start" spacing={2}>
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="subtitle1">{r.reviewerType} review</Typography>
                        <StatusChip status={r.status} />
                        {r.anonymous && <Chip size="small" label="Anonymous" />}
                      </Stack>
                      <Typography variant="caption" color="text.secondary" display="block">
                        By {r.anonymous ? "Anonymous" : r.reviewerId} · Updated {new Date(r.updatedAt).toLocaleDateString()}
                      </Typography>
                      {r.overallRating != null && (
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          Overall rating: <b>{r.calibratedRating || r.overallRating}</b>
                          {r.calibratedRating && ` (calibrated from ${r.overallRating})`}
                        </Typography>
                      )}
                      {r.strengths && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">Strengths</Typography>
                          <Typography variant="body2">{r.strengths}</Typography>
                        </Box>
                      )}
                      {r.improvements && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">Improvements</Typography>
                          <Typography variant="body2">{r.improvements}</Typography>
                        </Box>
                      )}
                      {r.employeeAcknowledged && (
                        <Alert severity="success" sx={{ mt: 2 }} icon={<DrawIcon />}>
                          Acknowledged by you on {new Date(r.employeeAcknowledgedAt).toLocaleDateString()}
                          {r.employeeComments && <Typography variant="caption" display="block">Your comment: {r.employeeComments}</Typography>}
                        </Alert>
                      )}
                    </Box>
                    {needsAck && (
                      <Button variant="contained" startIcon={<DrawIcon />} onClick={() => setAckTarget(r)}>
                        Acknowledge
                      </Button>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}

      {peerReviewsToGive.length > 0 && (
        <>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6" gutterBottom>Peer reviews I owe ({peerReviewsToGive.length})</Typography>
          <Stack spacing={1}>
            {peerReviewsToGive.map((r) => (
              <Card key={r._id} variant="outlined">
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2">Peer review for <b>{r.employeeId}</b></Typography>
                      <Typography variant="caption" color="text.secondary">Status: {r.status}</Typography>
                    </Box>
                    <Button size="small" variant="contained" href={`/reviews/${r._id}`}>
                      Complete review
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </>
      )}

      {/* Ack + signature dialog */}
      <Dialog open={!!ackTarget} onClose={() => setAckTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Acknowledge review</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Alert severity="info">
              Acknowledging confirms you've read this review. You can add comments — they're shared with your manager + HR.
            </Alert>
            <TextField
              fullWidth label="Digital signature (your full name)"
              value={ackForm.signature} onChange={(e) => setAckForm({ ...ackForm, signature: e.target.value })}
            />
            <TextField
              fullWidth multiline rows={3} label="Comments (optional)"
              value={ackForm.comments} onChange={(e) => setAckForm({ ...ackForm, comments: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAckTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={acknowledge} disabled={!ackForm.signature}>
            Acknowledge & sign
          </Button>
        </DialogActions>
      </Dialog>

      {/* 360 nomination dialog */}
      <Dialog open={nominateOpen} onClose={() => setNominateOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Nominate peers for 360 feedback</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Alert severity="info">
              Nominate 3-5 peers who've worked with you this cycle. Your manager will approve before the peers are asked.
            </Alert>
            <TextField select fullWidth label="Cycle" value={nominateForm.cycleId}
              onChange={(e) => setNominateForm({ ...nominateForm, cycleId: e.target.value })}>
              {cycles.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
            </TextField>
            <TextField
              fullWidth multiline rows={3} label="Peer employee IDs (comma-separated)"
              placeholder="INFYU101, INFYU102, INFYU103"
              value={nominateForm.peerIds}
              onChange={(e) => setNominateForm({ ...nominateForm, peerIds: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNominateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={nominate}>Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
