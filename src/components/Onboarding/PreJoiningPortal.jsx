import React, { useEffect, useState } from "react";
import {
  Alert, Avatar, Box, Button, Card, CardContent, Checkbox, Container, FormControlLabel,
  LinearProgress, Stack, TextField, Typography,
} from "@mui/material";
import { useParams } from "react-router-dom";
import CelebrationIcon from "@mui/icons-material/Celebration";
import SchoolIcon from "@mui/icons-material/School";
import DescriptionIcon from "@mui/icons-material/Description";
import { toast } from "react-toastify";
import axios from "axios";
import { endpoints } from "../../api/endpoints";

/**
 * Public pre-joining portal — accessed via emailed link before the employee
 * has an account. No login required; the token in the URL authenticates.
 */
export default function PreJoiningPortal() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updates, setUpdates] = useState({}); // taskId → { attachments: [], completed: bool }
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(endpoints.onboardingExt.publicPreJoining(token));
        setData(res.data?.data);
      } catch (err) {
        setError(err.response?.data?.msg || "This link is invalid or has expired. Please ask HR for a new one.");
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  const submit = async () => {
    setSubmitting(true);
    try {
      const taskUpdates = Object.entries(updates).map(([taskId, u]) => ({
        taskId,
        attachments: u.attachments || [],
        completed: !!u.completed,
      }));
      await axios.post(endpoints.onboardingExt.submitPreJoining(token), { taskUpdates });
      toast.success("Submitted! HR will contact you before your start date.");
      // Reload to show confirmation
      const res = await axios.get(endpoints.onboardingExt.publicPreJoining(token));
      setData(res.data?.data);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Submission failed — please try again.");
    } finally { setSubmitting(false); }
  };

  if (loading) return <Box p={6}><LinearProgress /></Box>;

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (data?.alreadySubmittedAt) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Card>
          <CardContent sx={{ textAlign: "center", py: 6 }}>
            <CelebrationIcon sx={{ fontSize: 72, color: "success.main" }} />
            <Typography variant="h4" gutterBottom>Thank you, {data.employeeName}!</Typography>
            <Typography color="text.secondary">
              Your pre-joining submission was received on{" "}
              {new Date(data.alreadySubmittedAt).toLocaleDateString()}.
              HR will reach out before your start date.
            </Typography>
            <Typography variant="body2" sx={{ mt: 2 }}>
              See you on <b>{new Date(data.startDate).toLocaleDateString()}</b> — welcome aboard!
            </Typography>
          </CardContent>
        </Card>
      </Container>
    );
  }

  const iconFor = (cat) => cat === "document" ? <DescriptionIcon /> : <SchoolIcon />;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Card sx={{ mb: 3, background: "linear-gradient(135deg, #6C50BF 0%, #A684E8 100%)", color: "white" }}>
        <CardContent sx={{ textAlign: "center", py: 4 }}>
          <Avatar sx={{ bgcolor: "rgba(255,255,255,0.2)", width: 72, height: 72, mx: "auto", mb: 2 }}>
            <CelebrationIcon sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography variant="h4" gutterBottom>Welcome, {data.employeeName}!</Typography>
          <Typography>
            We're excited to have you join us on <b>{new Date(data.startDate).toLocaleDateString()}</b>.
            Please complete these steps before your first day to make onboarding smooth.
          </Typography>
        </CardContent>
      </Card>

      <Typography variant="h6" gutterBottom>Pre-joining checklist</Typography>

      {data.tasks.length === 0 ? (
        <Alert severity="info">No tasks assigned yet. Sit tight — HR will be in touch.</Alert>
      ) : (
        <Stack spacing={1.5}>
          {data.tasks.map((t) => {
            const u = updates[t._id] || { attachments: [], completed: false };
            const completed = t.status === "completed" || u.completed;
            return (
              <Card key={t._id} variant="outlined">
                <CardContent sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                  <Avatar sx={{ bgcolor: completed ? "success.light" : "action.selected" }}>
                    {iconFor(t.category)}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1"><b>{t.title}</b> {t.required && <Typography component="span" variant="caption" color="error">*</Typography>}</Typography>
                    {t.description && <Typography variant="body2" color="text.secondary">{t.description}</Typography>}
                    {t.category === "document" && (
                      <TextField
                        size="small" fullWidth sx={{ mt: 1 }}
                        label="Upload URL (file link)"
                        placeholder="https://..."
                        value={(u.attachments || [])[0] || ""}
                        onChange={(e) => setUpdates({
                          ...updates,
                          [t._id]: { ...u, attachments: [e.target.value] },
                        })}
                      />
                    )}
                    <FormControlLabel
                      control={<Checkbox checked={completed} onChange={(e) => setUpdates({
                        ...updates,
                        [t._id]: { ...u, completed: e.target.checked },
                      })} />}
                      label="Completed"
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}

      <Box sx={{ mt: 3, textAlign: "center" }}>
        <Button
          size="large" variant="contained"
          disabled={submitting || data.tasks.length === 0}
          onClick={submit}
        >
          {submitting ? "Submitting…" : "Submit pre-joining"}
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
          You can only submit once. HR will verify and reach out if anything needs follow-up.
        </Typography>
      </Box>
    </Container>
  );
}
