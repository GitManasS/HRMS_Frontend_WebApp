import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, IconButton, MenuItem, Stack, Step, StepLabel, Stepper, TextField, Typography } from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import AddIcon from "@mui/icons-material/Add";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, Money, useConfirm, SectionCard } from "../ui";
import { useAuth } from "../../context/AuthContext";

const REASONS = ["annual_increment", "promotion", "retention", "market_correction", "role_change", "other"];

export default function SalaryRevisions() {
  const { hasRole, user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [openDetail, setOpenDetail] = useState(null);
  const [form, setForm] = useState({ employeeId: "", newCTC: "", effectiveFrom: "", reason: "annual_increment", justification: "" });
  const [decideForm, setDecideForm] = useState({ decision: "approved", remarks: "" });
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/salary-revisions");
      setRows(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const propose = async (submit) => {
    if (!form.employeeId || !form.newCTC || !form.effectiveFrom) return toast.error("Employee ID, new CTC and effective date required");
    try {
      await api.post("/api/salary-revisions", { ...form, newCTC: Number(form.newCTC), submit });
      toast.success(submit ? "Submitted for approval" : "Saved as draft");
      setOpenCreate(false);
      setForm({ employeeId: "", newCTC: "", effectiveFrom: "", reason: "annual_increment", justification: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const decide = async (id, decision, remarks) => {
    try {
      await api.post(`/api/salary-revisions/${id}/decide`, { decision, remarks });
      toast.success(`${decision}`);
      setOpenDetail(null); setDecideForm({ decision: "approved", remarks: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const apply = async (row) => {
    const ok = await confirm({
      title: "Apply salary revision?",
      message: `This will update ${row.employeeName}'s CTC from ₹${row.previousCTC.toLocaleString()} to ₹${row.newCTC.toLocaleString()} and generate an increment letter.`,
      confirmText: "Apply",
    });
    if (!ok) return;
    try {
      await api.post(`/api/salary-revisions/${row._id}/apply`);
      toast.success("Revision applied and letter generated");
      setOpenDetail(null);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "employeeName", label: "Employee", render: (r) => <Box><Typography fontWeight={500}>{r.employeeName}</Typography><Typography variant="caption" color="text.secondary">{r.employeeId}</Typography></Box> },
    { field: "previousCTC", label: "Previous", align: "right", render: (r) => <Money amount={r.previousCTC} digits={0} /> },
    { field: "newCTC", label: "Revised", align: "right", render: (r) => <Money amount={r.newCTC} digits={0} bold /> },
    { field: "percentIncrease", label: "Δ %", align: "right", render: (r) => (
      <Typography fontWeight={600} color={r.percentIncrease >= 0 ? "success.main" : "error.main"}>
        {r.percentIncrease >= 0 ? "+" : ""}{r.percentIncrease}%
      </Typography>
    ) },
    { field: "effectiveFrom", label: "Effective", render: (r) => new Date(r.effectiveFrom).toLocaleDateString() },
    { field: "reason", label: "Reason", render: (r) => <Chip size="small" label={(r.reason || "").replace(/_/g, " ")} variant="outlined" /> },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="Salary Revisions"
        subtitle="Propose increments, track approvals, apply to payroll"
        icon={<TrendingUpIcon />}
        actions={hasRole("admin", "hr", "manager") ? [
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpenCreate(true)}>New Revision</Button>,
        ] : undefined}
      />

      <DataTable
        rows={rows}
        columns={columns}
        loading={loading}
        onRowClick={(r) => setOpenDetail(r)}
        filters={[{ key: "status", label: "Status", field: "status", options: ["draft", "pending_approval", "approved", "rejected", "applied", "cancelled"].map((s) => ({ value: s, label: s })) }]}
        emptyTitle="No revisions yet"
        emptyDescription="Propose an increment for an employee to start"
        exportFilename="salary-revisions.csv"
      />

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} fullWidth maxWidth="sm">
        <DialogTitle>Propose Salary Revision</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField size="small" fullWidth label="Employee ID" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} />
            <TextField size="small" fullWidth type="number" label="New CTC (₹ annual)" value={form.newCTC} onChange={(e) => setForm({ ...form, newCTC: e.target.value })} />
            <TextField size="small" fullWidth type="date" label="Effective From" InputLabelProps={{ shrink: true }} value={form.effectiveFrom} onChange={(e) => setForm({ ...form, effectiveFrom: e.target.value })} />
            <TextField size="small" select fullWidth label="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}>
              {REASONS.map((r) => <MenuItem key={r} value={r}>{r.replace(/_/g, " ")}</MenuItem>)}
            </TextField>
            <TextField size="small" fullWidth multiline rows={3} label="Justification" value={form.justification} onChange={(e) => setForm({ ...form, justification: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Cancel</Button>
          <Button onClick={() => propose(false)}>Save Draft</Button>
          <Button variant="contained" onClick={() => propose(true)}>Submit for Approval</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!openDetail} onClose={() => setOpenDetail(null)} fullWidth maxWidth="md">
        {openDetail && (
          <>
            <DialogTitle>
              {openDetail.employeeName} — {openDetail.percentIncrease >= 0 ? "+" : ""}{openDetail.percentIncrease}%
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={2} mb={3}>
                <Grid item xs={6} sm={3}><Typography variant="caption" color="text.secondary">Previous CTC</Typography><Typography fontWeight={600}><Money amount={openDetail.previousCTC} digits={0} /></Typography></Grid>
                <Grid item xs={6} sm={3}><Typography variant="caption" color="text.secondary">New CTC</Typography><Typography fontWeight={600} color="primary.main"><Money amount={openDetail.newCTC} digits={0} /></Typography></Grid>
                <Grid item xs={6} sm={3}><Typography variant="caption" color="text.secondary">Effective</Typography><Typography>{new Date(openDetail.effectiveFrom).toLocaleDateString()}</Typography></Grid>
                <Grid item xs={6} sm={3}><Typography variant="caption" color="text.secondary">Reason</Typography><Chip size="small" label={(openDetail.reason || "").replace(/_/g, " ")} /></Grid>
                {openDetail.justification && (
                  <Grid item xs={12}><Typography variant="caption" color="text.secondary">Justification</Typography><Typography variant="body2">{openDetail.justification}</Typography></Grid>
                )}
              </Grid>

              <SectionCard title="Approval Chain">
                <Stepper activeStep={openDetail.approvalChain.findIndex((a) => a.decision === "pending")} alternativeLabel>
                  {openDetail.approvalChain.map((a, idx) => (
                    <Step key={idx} completed={a.decision === "approved"}>
                      <StepLabel error={a.decision === "rejected"}>
                        <Typography variant="caption" fontWeight={600}>{a.approverRole || a.approverId}</Typography>
                        {a.approverId && <Typography variant="caption" display="block" color="text.secondary">{a.approverId}</Typography>}
                        <Typography variant="caption" color={a.decision === "approved" ? "success.main" : a.decision === "rejected" ? "error.main" : "text.secondary"}>
                          {a.decision}{a.decidedAt ? ` • ${new Date(a.decidedAt).toLocaleDateString()}` : ""}
                        </Typography>
                        {a.remarks && <Typography variant="caption" display="block" fontStyle="italic">"{a.remarks}"</Typography>}
                      </StepLabel>
                    </Step>
                  ))}
                </Stepper>
              </SectionCard>

              {openDetail.status === "pending_approval" && (() => {
                const myStep = openDetail.approvalChain.find(
                  (a) => a.decision === "pending" &&
                    (a.approverId === user?.employeeid || a.approverRole === (user?.role || "").toLowerCase())
                );
                if (!myStep) return null;
                return (
                  <Box mt={3}>
                    <Alert severity="info" sx={{ mb: 2 }}>You are the current approver</Alert>
                    <TextField size="small" fullWidth multiline rows={2} label="Remarks (optional)" sx={{ mb: 2 }} value={decideForm.remarks} onChange={(e) => setDecideForm({ ...decideForm, remarks: e.target.value })} />
                    <Stack direction="row" spacing={1}>
                      <Button variant="contained" color="success" onClick={() => decide(openDetail._id, "approved", decideForm.remarks)}>Approve</Button>
                      <Button variant="contained" color="error" onClick={() => decide(openDetail._id, "rejected", decideForm.remarks)}>Reject</Button>
                    </Stack>
                  </Box>
                );
              })()}

              {openDetail.status === "approved" && hasRole("admin", "hr") && (
                <Box mt={3}>
                  <Alert severity="success" sx={{ mb: 2 }}>All approvals received. Click Apply to update CTC and generate increment letter.</Alert>
                  <Button variant="contained" onClick={() => apply(openDetail)}>Apply Revision</Button>
                </Box>
              )}

              {openDetail.status === "applied" && (
                <Alert severity="success" sx={{ mt: 3 }}>
                  Applied {openDetail.appliedAt ? new Date(openDetail.appliedAt).toLocaleDateString() : ""}.
                  {openDetail.letterGenerated && " Increment letter generated."}
                </Alert>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDetail(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
