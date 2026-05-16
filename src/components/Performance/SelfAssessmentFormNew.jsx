import React, { useState } from "react";
import {
  Box, Button, CircularProgress, Grid, MenuItem, Rating, Stack, Stepper, Step, StepLabel,
  TextField, Typography,
} from "@mui/material";
import AssignmentIndOutlinedIcon from "@mui/icons-material/AssignmentIndOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/client";
import { PageHeader, SectionCard } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";

const STEPS = ["Self Ratings", "Accomplishments", "Growth", "Aspirations"];

const RATING_FIELDS = [
  { key: "workQuality", label: "Work Quality" },
  { key: "productivity", label: "Productivity" },
  { key: "communicationSkills", label: "Communication" },
  { key: "teamwork", label: "Teamwork" },
  { key: "problemSolvingSkills", label: "Problem Solving" },
  { key: "attendancePunctuality", label: "Attendance & Punctuality" },
];

const WORK_STYLES = ["collaborative", "independent", "hybrid", "structured", "flexible"];

export default function SelfAssessmentFormNew() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    employeeID: "", assessmentPeriod: "",
    workQuality: 0, productivity: 0, communicationSkills: 0, teamwork: 0,
    problemSolvingSkills: 0, attendancePunctuality: 0,
    achievements: "", strengths: "", learningActivities: "",
    skillsToImprove: "", challengesFaced: "", selfImprovementEfforts: "", supportNeeded: "",
    shortTermGoals: "", longTermGoals: "", careerAspirations: "",
    preferredWorkStyle: "hybrid", feedbackOnManagement: "", employeeComments: "",
    overallRating: 0,
  });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.employeeID) return toast.error("Employee ID required");
    setLoading(true);
    try {
      await api.post("/api/feedback/selfassesmentform", form);
      toast.success("Self-assessment submitted");
      nav("/performance");
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  };

  const content = () => {
    if (step === 0) return (
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}><TextField fullWidth label="Employee ID *" value={form.employeeID} onChange={(e) => set("employeeID", e.target.value)} required /></Grid>
        <Grid item xs={12} sm={6}><TextField fullWidth label="Assessment Period" placeholder="e.g. H1 2026 / Q1 2026" value={form.assessmentPeriod} onChange={(e) => set("assessmentPeriod", e.target.value)} /></Grid>
        {RATING_FIELDS.map((f) => (
          <Grid item xs={12} sm={6} key={f.key}>
            <Box sx={{ p: 2, borderRadius: 2, border: "1px solid", borderColor: "divider" }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 0.5 }}>{f.label}</Typography>
              <Rating size="large" value={Number(form[f.key]) || 0} onChange={(_, v) => set(f.key, v || 0)} />
            </Box>
          </Grid>
        ))}
      </Grid>
    );
    if (step === 1) return (
      <Stack spacing={2}>
        <TextField fullWidth multiline minRows={3} label="Key achievements" value={form.achievements} onChange={(e) => set("achievements", e.target.value)} />
        <TextField fullWidth multiline minRows={3} label="Your strengths" value={form.strengths} onChange={(e) => set("strengths", e.target.value)} />
        <TextField fullWidth multiline minRows={3} label="Learning activities undertaken" value={form.learningActivities} onChange={(e) => set("learningActivities", e.target.value)} />
      </Stack>
    );
    if (step === 2) return (
      <Stack spacing={2}>
        <TextField fullWidth multiline minRows={3} label="Skills to improve" value={form.skillsToImprove} onChange={(e) => set("skillsToImprove", e.target.value)} />
        <TextField fullWidth multiline minRows={3} label="Challenges faced" value={form.challengesFaced} onChange={(e) => set("challengesFaced", e.target.value)} />
        <TextField fullWidth multiline minRows={3} label="Self-improvement efforts" value={form.selfImprovementEfforts} onChange={(e) => set("selfImprovementEfforts", e.target.value)} />
        <TextField fullWidth multiline minRows={2} label="Support needed" value={form.supportNeeded} onChange={(e) => set("supportNeeded", e.target.value)} />
      </Stack>
    );
    return (
      <Stack spacing={2}>
        <TextField fullWidth multiline minRows={2} label="Short-term goals (3-6 months)" value={form.shortTermGoals} onChange={(e) => set("shortTermGoals", e.target.value)} />
        <TextField fullWidth multiline minRows={2} label="Long-term goals (1-3 years)" value={form.longTermGoals} onChange={(e) => set("longTermGoals", e.target.value)} />
        <TextField fullWidth multiline minRows={2} label="Career aspirations" value={form.careerAspirations} onChange={(e) => set("careerAspirations", e.target.value)} />
        <TextField fullWidth select label="Preferred Work Style" value={form.preferredWorkStyle} onChange={(e) => set("preferredWorkStyle", e.target.value)}>
          {WORK_STYLES.map((s) => <MenuItem key={s} value={s} sx={{ textTransform: "capitalize" }}>{s}</MenuItem>)}
        </TextField>
        <TextField fullWidth multiline minRows={2} label="Feedback on management / team" value={form.feedbackOnManagement} onChange={(e) => set("feedbackOnManagement", e.target.value)} />
        <TextField fullWidth multiline minRows={2} label="Additional comments" value={form.employeeComments} onChange={(e) => set("employeeComments", e.target.value)} />
        <Box sx={{ p: 2, borderRadius: 2, bgcolor: "#F4EDFA" }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 0.5 }}>Overall self-rating</Typography>
          <Rating size="large" value={Number(form.overallRating) || 0} onChange={(_, v) => set("overallRating", v || 0)} />
        </Box>
      </Stack>
    );
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Self-Assessment"
        subtitle="Reflect on your work and set growth goals"
        icon={<AssignmentIndOutlinedIcon />}
      />

      <SectionCard>
        <Stepper activeStep={step} alternativeLabel sx={{ mb: 4 }}>
          {STEPS.map((l) => <Step key={l}><StepLabel>{l}</StepLabel></Step>)}
        </Stepper>

        <Box sx={{ mb: 4 }}>{content()}</Box>

        <Stack direction="row" justifyContent="space-between" alignItems="center" pt={2} sx={{ borderTop: "1px solid", borderColor: "divider" }}>
          <Button startIcon={<ArrowBackIcon />} disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
          <Typography variant="caption" color="text.secondary">Step {step + 1} of {STEPS.length}</Typography>
          {step < STEPS.length - 1 ? (
            <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={() => setStep((s) => s + 1)}>Next</Button>
          ) : (
            <Button
              variant="contained" color="success"
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SendOutlinedIcon />}
              disabled={loading || !form.employeeID}
              onClick={submit}
            >
              {loading ? "Submitting…" : "Submit Assessment"}
            </Button>
          )}
        </Stack>
      </SectionCard>
    </Box>
  );
}
