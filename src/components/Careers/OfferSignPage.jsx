import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Alert, Box, Button, Card, CardContent, Container, Divider, Stack, TextField, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import axios from "axios";
import { toast } from "react-toastify";
export default function OfferSignPage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [signature, setSignature] = useState("");
  const [declineReason, setDeclineReason] = useState("");
  const [mode, setMode] = useState(null);
  const [done, setDone] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`/api/public/careers/offer/${token}`);
        setData(res.data.data);
      } catch (err) { toast.error(err.response?.data?.message || "Offer link invalid or expired"); }
    })();
  }, [token]);

  const sign = async (decision) => {
    if (decision === "accept" && !signature) return toast.error("Please sign with your full name");
    try {
      const res = await axios.post(`/api/public/careers/offer/${token}/sign`, { decision, signature, declineReason });
      setDone(res.data.data.status);
      toast.success(decision === "accept" ? "Congratulations! Offer accepted." : "Offer declined");
    } catch (err) { toast.error(err.response?.data?.message || "Could not process"); }
  };

  if (!data) return <Box p={4} textAlign="center"><Typography>Loading offer...</Typography></Box>;
  const { candidate, offer } = data;

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh", py: 6 }}>
      <Container maxWidth="md">
        {done ? (
          <Card sx={{ textAlign: "center", py: 6 }}>
            <CardContent>
              {done === "accepted" ? <CheckCircleIcon sx={{ fontSize: 64, color: "success.main" }} /> : <CancelIcon sx={{ fontSize: 64, color: "warning.main" }} />}
              <Typography variant="h5" mt={2}>{done === "accepted" ? "Welcome aboard!" : "Offer declined"}</Typography>
              <Typography color="text.secondary" mt={1}>{done === "accepted" ? "Our HR team will reach out with next steps." : "Thank you for considering us."}</Typography>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="overline" color="primary">OFFER LETTER</Typography>
              <Typography variant="h4" fontWeight={700} gutterBottom>Hi {candidate?.name},</Typography>
              <Typography variant="body1" paragraph>
                We're delighted to extend an offer for the position of <b>{candidate?.jobId?.title}</b>
                {candidate?.jobId?.department && ` in ${candidate.jobId.department}`}
                {candidate?.jobId?.location && `, based in ${candidate.jobId.location}`}.
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between"><span>Annual CTC</span><b>₹{Number(offer?.ctc || 0).toLocaleString("en-IN")}</b></Stack>
                {offer?.joiningBonus > 0 && <Stack direction="row" justifyContent="space-between"><span>Joining Bonus</span><b>₹{Number(offer.joiningBonus).toLocaleString("en-IN")}</b></Stack>}
                {offer?.expectedJoiningDate && <Stack direction="row" justifyContent="space-between"><span>Expected Joining</span><b>{new Date(offer.expectedJoiningDate).toLocaleDateString()}</b></Stack>}
              </Stack>
              {offer?.notes && <Alert severity="info" sx={{ mt: 2 }}>{offer.notes}</Alert>}
              <Divider sx={{ my: 3 }} />

              {!mode && (
                <Stack direction="row" spacing={2} justifyContent="center">
                  <Button size="large" variant="contained" color="success" onClick={() => setMode("accept")}>Accept Offer</Button>
                  <Button size="large" variant="outlined" color="error" onClick={() => setMode("decline")}>Decline</Button>
                </Stack>
              )}

              {mode === "accept" && (
                <Stack spacing={2}>
                  <Typography variant="subtitle2">Type your full legal name to sign:</Typography>
                  <TextField fullWidth size="small" value={signature} onChange={(e) => setSignature(e.target.value)} placeholder="Full Name" />
                  <Stack direction="row" spacing={1}>
                    <Button onClick={() => setMode(null)}>Back</Button>
                    <Button variant="contained" color="success" onClick={() => sign("accept")}>Sign & Accept</Button>
                  </Stack>
                </Stack>
              )}

              {mode === "decline" && (
                <Stack spacing={2}>
                  <TextField fullWidth size="small" multiline rows={3} label="Reason (optional)" value={declineReason} onChange={(e) => setDeclineReason(e.target.value)} />
                  <Stack direction="row" spacing={1}>
                    <Button onClick={() => setMode(null)}>Back</Button>
                    <Button variant="contained" color="error" onClick={() => sign("decline")}>Decline Offer</Button>
                  </Stack>
                </Stack>
              )}
            </CardContent>
          </Card>
        )}
      </Container>
    </Box>
  );
}
