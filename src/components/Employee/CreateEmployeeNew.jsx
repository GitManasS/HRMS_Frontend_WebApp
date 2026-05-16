import React, { useState } from "react";
import {
  Box, Button, CircularProgress, Grid, MenuItem, Stack, Step, StepLabel, Stepper,
  TextField, Typography, Alert,
} from "@mui/material";
import GroupAddOutlinedIcon from "@mui/icons-material/GroupAddOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { PageHeader, SectionCard } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";

const STEPS = ["Personal Info", "Job & Role", "Compensation", "Documents"];

const STATES = ["Karnataka", "Maharashtra", "Tamil Nadu", "Telangana", "West Bengal", "Gujarat", "Kerala", "Delhi", "Uttar Pradesh", "Haryana"];
const WORK_MODES = ["onsite", "hybrid", "remote"];
const ROLES = ["employee", "manager", "hr", "admin", "storemanager"];

export default function CreateEmployeeNew() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState({
    profilePicture: null,
    panCard: null,
    aadharCard: null,
    latestDegree: null,
    drivingLicense: null,
    previousCompanyLetter: null,
  });
  const [form, setForm] = useState({
    name: "", email: "", contactNumber: "",
    role: "employee", manager: "", department: "", designation: "",
    offeredSalary: "", TDSAmount: "0",
    dateOfJoining: new Date().toISOString().slice(0, 10), dateOfBirth: "",
    jobLocation: "Karnataka", workMode: "hybrid",
    panNumber: "", aadharNumber: "",
    annualLeave: 18, sickLeave: 10, casualleave: 12,
    password: Math.random().toString(36).slice(2, 10),
  });

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const onFileChange = (key) => (e) => setFiles((prev) => ({ ...prev, [key]: e.target.files?.[0] || null }));

  const canNext = () => {
    if (step === 0) return form.name && form.email && form.contactNumber;
    if (step === 1) return form.role && form.manager && form.department;
    if (step === 2) return form.offeredSalary && form.dateOfJoining;
    if (step === 3) return files.panCard && files.aadharCard;
    return false;
  };

  const submit = async () => {
    if (!files.panCard || !files.aadharCard) {
      toast.error("PAN Card and Aadhar Card are mandatory");
      return;
    }
    setLoading(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== undefined && v !== "") payload.append(k, v);
      });
      Object.entries(files).forEach(([k, v]) => {
        if (v) payload.append(k, v);
      });
      await api.post("/api/employees", payload, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success(`${form.name} added successfully`);
      nav("/employees");
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  };

  const stepContent = () => {
    if (step === 0) return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}><TextField fullWidth label="Full Name *" value={form.name} onChange={update("name")} /></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth type="email" label="Email *" value={form.email} onChange={update("email")} /></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth label="Contact Number *" value={form.contactNumber} onChange={update("contactNumber")} /></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth type="date" label="Date of Birth" InputLabelProps={{ shrink: true }} value={form.dateOfBirth} onChange={update("dateOfBirth")} /></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth label="PAN Number" value={form.panNumber} onChange={(e) => setForm({ ...form, panNumber: e.target.value.toUpperCase() })} /></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth label="Aadhar Number" value={form.aadharNumber} onChange={update("aadharNumber")} /></Grid>
      </Grid>
    );
    if (step === 1) return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}><TextField select fullWidth label="Role *" value={form.role} onChange={update("role")}>{ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}</TextField></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth label="Reporting Manager (Employee ID) *" value={form.manager} onChange={update("manager")} helperText="e.g. EMP-001" /></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth label="Department *" value={form.department} onChange={update("department")} /></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth label="Designation" value={form.designation} onChange={update("designation")} /></Grid>
        <Grid item xs={12} md={6}><TextField select fullWidth label="Job Location" value={form.jobLocation} onChange={update("jobLocation")}>{STATES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}</TextField></Grid>
        <Grid item xs={12} md={6}><TextField select fullWidth label="Work Mode" value={form.workMode} onChange={update("workMode")}>{WORK_MODES.map((w) => <MenuItem key={w} value={w}>{w}</MenuItem>)}</TextField></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth type="date" label="Date of Joining *" InputLabelProps={{ shrink: true }} value={form.dateOfJoining} onChange={update("dateOfJoining")} /></Grid>
      </Grid>
    );
    if (step === 2) return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}><TextField fullWidth type="number" label="Annual CTC *" value={form.offeredSalary} onChange={update("offeredSalary")} helperText="₹ per year" /></Grid>
        <Grid item xs={12} md={6}><TextField fullWidth type="number" label="TDS Amount (monthly)" value={form.TDSAmount} onChange={update("TDSAmount")} /></Grid>
        <Grid item xs={12}><Alert severity="info">Leave balance will be allocated on joining date. Defaults below are editable.</Alert></Grid>
        <Grid item xs={12} md={4}><TextField fullWidth type="number" label="Annual Leave (days)" value={form.annualLeave} onChange={update("annualLeave")} /></Grid>
        <Grid item xs={12} md={4}><TextField fullWidth type="number" label="Sick Leave (days)" value={form.sickLeave} onChange={update("sickLeave")} /></Grid>
        <Grid item xs={12} md={4}><TextField fullWidth type="number" label="Casual Leave (days)" value={form.casualleave} onChange={update("casualleave")} /></Grid>
      </Grid>
    );
    const fileRow = (key, label, required = false, accept = ".pdf,.jpg,.jpeg,.png") => (
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        gap={1.5}
        sx={{ p: 1.5, border: "1px solid", borderColor: "divider", borderRadius: 2 }}
      >
        <Box>
          <Typography sx={{ fontWeight: 600 }}>
            {label}{required ? " *" : ""}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {files[key] ? files[key].name : "No file selected"}
          </Typography>
        </Box>
        <Button
          component="label"
          variant="outlined"
          size="small"
          startIcon={<CloudUploadOutlinedIcon />}
        >
          Upload Document
          <input hidden type="file" accept={accept} onChange={onFileChange(key)} />
        </Button>
      </Stack>
    );

    return (
      <Stack spacing={2}>
        <Alert severity="info">
          Upload mandatory identity documents before creating employee.
        </Alert>
        {fileRow("panCard", "PAN Card", true)}
        {fileRow("aadharCard", "Aadhar Card", true)}
        {fileRow("profilePicture", "Profile Picture", false, ".jpg,.jpeg,.png")}
        {fileRow("latestDegree", "Latest Degree")}
        {fileRow("drivingLicense", "Driving License")}
        {fileRow("previousCompanyLetter", "Previous Company Letter")}
        <Box sx={{ p: 2, bgcolor: "background.paper", borderRadius: 2, border: "1px solid", borderColor: "divider" }}>
          <Typography variant="subtitle2" mb={1}>Temporary password</Typography>
          <Typography sx={{ fontFamily: "monospace", fontSize: 14, color: "primary.main", fontWeight: 600 }}>
            {form.password}
          </Typography>
          <Typography variant="caption" color="text.secondary">Employee will be prompted to change this on first login.</Typography>
        </Box>
      </Stack>
    );
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Add New Employee"
        subtitle="Onboard a new team member into the organization"
        icon={<GroupAddOutlinedIcon />}
      />

      <SectionCard>
        <Stepper activeStep={step} alternativeLabel sx={{ mb: 4 }}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box sx={{ mb: 4 }}>{stepContent()}</Box>

        <Stack direction="row" justifyContent="space-between" alignItems="center" pt={2} sx={{ borderTop: "1px solid", borderColor: "divider" }}>
          <Button
            startIcon={<ArrowBackIcon />}
            disabled={step === 0}
            onClick={() => setStep((s) => s - 1)}
          >
            Back
          </Button>
          <Typography variant="caption" color="text.secondary">
            Step {step + 1} of {STEPS.length}
          </Typography>
          {step < STEPS.length - 1 ? (
            <Button
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              disabled={!canNext()}
              onClick={() => setStep((s) => s + 1)}
            >
              Next
            </Button>
          ) : (
            <Button
              variant="contained"
              color="success"
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <CheckCircleOutlineIcon />}
              disabled={loading || !canNext()}
              onClick={submit}
            >
              {loading ? "Creating…" : "Create Employee"}
            </Button>
          )}
        </Stack>
      </SectionCard>
    </Box>
  );
}
