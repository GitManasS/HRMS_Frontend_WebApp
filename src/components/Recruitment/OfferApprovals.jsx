import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Grid, MenuItem, Stack, Step, StepLabel, Stepper, TextField, Typography,
} from "@mui/material";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ApartmentIcon from "@mui/icons-material/Apartment";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState, StatusChip } from "../ui";
import { useAuth } from "../../context/AuthContext";

/**
 * Unified approvals dashboard for:
 *  - Job requisitions awaiting approval (headcount → HR → CHRO)
 *  - Offers awaiting approval (manager → HR)
 *
 * Each approver sees only items assigned to them at the current step.
 */
export default function OfferApprovals() {
  const { user } = useAuth();
  const myId = user?.employee?.employeeid;
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [decisionTarget, setDecisionTarget] = useState(null); // { kind: "job"|"offer", item, decision }
  const [notes, setNotes] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [jRes, cRes] = await Promise.all([
        api.get("/api/recruitment/jobs?status=pending_approval"),
        api.get("/api/recruitment/candidates").catch(() => ({ data: { data: [] } })),
      ]);
      setJobs(jRes.data?.data || []);
      setCandidates((cRes.data?.data || []).filter((c) => c.offer?.status === "pending_approval"));
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const myPendingStep = (chain) => (chain || []).find((s) => s.approverId === myId && s.status === "pending");

  const decide = async () => {
    const { kind, item, decision } = decisionTarget;
    try {
      if (kind === "job") {
        await api.post(endpoints.recruitmentExt.approveJobStep(item._id), { decision, notes });
      } else {
        await api.post(endpoints.recruitmentExt.approveOfferStep(item._id), { decision, notes });
      }
      toast.success(decision === "approved" ? "Approved" : "Rejected");
      setDecisionTarget(null);
      setNotes("");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const publishJob = async (job) => {
    try {
      await api.post(endpoints.recruitmentExt.publishJob(job._id));
      toast.success("Published — job is now open");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const renderChain = (chain) => {
    const activeIdx = (chain || []).findIndex((s) => s.status === "pending");
    return (
      <Stepper activeStep={activeIdx < 0 ? (chain?.length || 0) : activeIdx} alternativeLabel sx={{ mb: 2 }}>
        {(chain || []).map((s, i) => (
          <Step key={i} completed={s.status === "approved"}>
            <StepLabel
              error={s.status === "rejected"}
              optional={<Typography variant="caption">{s.approverRole} · {s.approverId || "—"}</Typography>}
            >
              {s.status === "approved" ? "Approved" : s.status === "rejected" ? "Rejected" : "Pending"}
            </StepLabel>
          </Step>
        ))}
      </Stepper>
    );
  };

  const myJobApprovals = jobs.filter((j) => myPendingStep(j.approvalChain));
  const myOfferApprovals = candidates.filter((c) => myPendingStep(c.offer?.approvalChain));
  const approvedJobs = jobs.filter((j) => j.approvalStatus === "approved");

  return (
    <Box p={3}>
      <PageHeader
        title="Approvals Inbox"
        subtitle="Job requisitions + offer approvals waiting on you"
        icon={<WorkOutlineIcon />}
      />

      {!loading && myJobApprovals.length === 0 && myOfferApprovals.length === 0 && approvedJobs.length === 0 && (
        <EmptyState
          title="Nothing awaiting your approval"
          description="When someone submits a job or offer for you to review, it'll show up here."
        />
      )}

      {myJobApprovals.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>Job requisitions ({myJobApprovals.length})</Typography>
          <Stack spacing={2}>
            {myJobApprovals.map((j) => (
              <Card key={j._id} variant="outlined">
                <CardContent>
                  <Stack direction="row" spacing={2} alignItems="flex-start">
                    <ApartmentIcon color="primary" />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle1"><b>{j.title}</b></Typography>
                      <Typography variant="caption" color="text.secondary">
                        {j.department} · {j.location} · {j.employmentType}
                        {j.openings > 1 && ` · ${j.openings} openings`}
                      </Typography>
                      {(j.salaryMin || j.salaryMax) && (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          Budget: ₹{j.salaryMin?.toLocaleString() || "—"} – ₹{j.salaryMax?.toLocaleString() || "—"}
                        </Typography>
                      )}
                      <Typography variant="body2" sx={{ mt: 1 }}>{j.description}</Typography>
                      <Divider sx={{ my: 2 }} />
                      {renderChain(j.approvalChain)}
                    </Box>
                    <Stack spacing={1}>
                      <Button variant="contained" color="success" startIcon={<ThumbUpIcon />}
                        onClick={() => setDecisionTarget({ kind: "job", item: j, decision: "approved" })}>
                        Approve
                      </Button>
                      <Button variant="outlined" color="error" startIcon={<ThumbDownIcon />}
                        onClick={() => setDecisionTarget({ kind: "job", item: j, decision: "rejected" })}>
                        Reject
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Box>
      )}

      {myOfferApprovals.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>Offer approvals ({myOfferApprovals.length})</Typography>
          <Stack spacing={2}>
            {myOfferApprovals.map((c) => (
              <Card key={c._id} variant="outlined">
                <CardContent>
                  <Stack direction="row" spacing={2} alignItems="flex-start">
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle1"><b>{c.name}</b></Typography>
                      <Typography variant="caption" color="text.secondary">{c.email} · {c.phone || "—"}</Typography>
                      <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="caption" color="text.secondary">Offered CTC</Typography>
                          <Typography variant="h6">₹{c.offer?.ctc?.toLocaleString()}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="caption" color="text.secondary">Expected joining</Typography>
                          <Typography variant="body2">{c.offer?.expectedJoiningDate ? new Date(c.offer.expectedJoiningDate).toLocaleDateString() : "—"}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="caption" color="text.secondary">Current CTC</Typography>
                          <Typography variant="body2">₹{c.currentCtc?.toLocaleString() || "—"}</Typography>
                        </Grid>
                      </Grid>
                      {c.offer?.breakup && (
                        <Box sx={{ mt: 1, p: 1, bgcolor: "background.default", borderRadius: 1 }}>
                          <Typography variant="caption" color="text.secondary">CTC breakup</Typography>
                          <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 0.5 }}>
                            {Object.entries(c.offer.breakup).filter(([, v]) => v).map(([k, v]) => (
                              <Chip key={k} size="small" label={`${k}: ₹${Number(v).toLocaleString()}`} />
                            ))}
                          </Stack>
                        </Box>
                      )}
                      <Divider sx={{ my: 2 }} />
                      {renderChain(c.offer?.approvalChain)}
                    </Box>
                    <Stack spacing={1}>
                      <Button variant="contained" color="success" startIcon={<ThumbUpIcon />}
                        onClick={() => setDecisionTarget({ kind: "offer", item: c, decision: "approved" })}>
                        Approve
                      </Button>
                      <Button variant="outlined" color="error" startIcon={<ThumbDownIcon />}
                        onClick={() => setDecisionTarget({ kind: "offer", item: c, decision: "rejected" })}>
                        Reject
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Box>
      )}

      {approvedJobs.length > 0 && (
        <Box>
          <Typography variant="h6" gutterBottom>Ready to publish</Typography>
          <Stack spacing={1}>
            {approvedJobs.map((j) => (
              <Card key={j._id} variant="outlined">
                <CardContent sx={{ display: "flex", alignItems: "center", gap: 2, py: "12px !important" }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2"><b>{j.title}</b> — {j.department}</Typography>
                    <Typography variant="caption" color="text.secondary">Fully approved. Click publish to open for applications.</Typography>
                  </Box>
                  <StatusChip status="approved" />
                  <Button variant="contained" size="small" onClick={() => publishJob(j)}>Publish</Button>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Box>
      )}

      <Dialog open={!!decisionTarget} onClose={() => setDecisionTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>{decisionTarget?.decision === "approved" ? "Approve" : "Reject"} {decisionTarget?.kind}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {decisionTarget?.decision === "rejected" && (
              <Alert severity="warning">Rejection ends this approval flow. The requestor will see your notes.</Alert>
            )}
            <TextField
              fullWidth multiline rows={3}
              label={decisionTarget?.decision === "rejected" ? "Rejection reason (required)" : "Notes (optional)"}
              value={notes} onChange={(e) => setNotes(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDecisionTarget(null)}>Cancel</Button>
          <Button
            variant="contained"
            color={decisionTarget?.decision === "approved" ? "success" : "error"}
            onClick={decide}
            disabled={decisionTarget?.decision === "rejected" && !notes.trim()}
          >
            Confirm {decisionTarget?.decision}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
