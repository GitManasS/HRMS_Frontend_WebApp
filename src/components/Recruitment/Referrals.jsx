import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, TextField } from "@mui/material";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import AddIcon from "@mui/icons-material/Add";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip } from "../ui";

export default function Referrals() {
  const [rows, setRows] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ candidateName: "", candidateEmail: "", candidatePhone: "", jobId: "", resumeUrl: "", message: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [r, j] = await Promise.all([api.get("/api/recruitment-ext/referrals/mine"), api.get("/api/recruitment/jobs?status=open")]);
      setRows(r.data.data || []);
      setJobs(j.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.candidateName || !form.candidateEmail) return toast.error("Name and email required");
    try {
      await api.post("/api/recruitment-ext/referrals", form);
      toast.success("Referral submitted. HR will review.");
      setOpen(false); setForm({ candidateName: "", candidateEmail: "", candidatePhone: "", jobId: "", resumeUrl: "", message: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "candidateName", label: "Candidate" },
    { field: "candidateEmail", label: "Email" },
    { field: "jobId.title", label: "Position", render: (r) => r.jobId?.title || "—" },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { field: "bonusEligible", label: "Bonus", render: (r) => r.bonusEligible ? `Eligible: ₹${r.bonusAmount || 0}` : "—" },
    { field: "createdAt", label: "Referred", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <Box p={3}>
      <PageHeader title="My Referrals" subtitle="Refer friends for open positions and earn a bonus" icon={<PeopleAltIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Refer a Candidate</Button>]} />

      <DataTable rows={rows} columns={columns} loading={loading} emptyTitle="No referrals yet" emptyDescription="Refer someone to an open position" exportFilename="referrals.csv" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Refer a Candidate</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Name" value={form.candidateName} onChange={(e) => setForm({ ...form, candidateName: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="email" label="Email" value={form.candidateEmail} onChange={(e) => setForm({ ...form, candidateEmail: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Phone" value={form.candidatePhone} onChange={(e) => setForm({ ...form, candidatePhone: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField select size="small" fullWidth label="For Position" value={form.jobId} onChange={(e) => setForm({ ...form, jobId: e.target.value })}>
              <MenuItem value="">— Any —</MenuItem>
              {jobs.map((j) => <MenuItem key={j._id} value={j._id}>{j.title}</MenuItem>)}
            </TextField></Grid>
            <Grid item xs={12}><TextField size="small" fullWidth label="Resume URL" value={form.resumeUrl} onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField size="small" fullWidth multiline rows={3} label="Why this person?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submit}>Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
