import React, { useEffect, useState } from "react";
import {
  Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, IconButton, Rating, Stack, TextField, Typography,
} from "@mui/material";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import DeleteIcon from "@mui/icons-material/Delete";
import StarIcon from "@mui/icons-material/Star";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState, useConfirm } from "../ui";

export default function TalentPool() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [skillFilter, setSkillFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [rateTarget, setRateTarget] = useState(null);
  const [rateForm, setRateForm] = useState({ rating: 0, tags: "" });
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const params = [];
      if (skillFilter) params.push(`skill=${encodeURIComponent(skillFilter)}`);
      if (tagFilter) params.push(`tag=${encodeURIComponent(tagFilter)}`);
      const qs = params.length ? `?${params.join("&")}` : "";
      const res = await api.get(`${endpoints.recruitmentExt.talentPool}${qs}`);
      setCandidates(res.data?.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const saveRating = async () => {
    try {
      const tags = rateForm.tags.split(",").map((t) => t.trim()).filter(Boolean);
      await api.patch(endpoints.recruitmentExt.rateCandidate(rateTarget._id), {
        rating: Number(rateForm.rating) || undefined,
        tags,
      });
      toast.success("Rating saved");
      setRateTarget(null);
      setRateForm({ rating: 0, tags: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const gdprDelete = async (c) => {
    const ok = await confirm({
      title: "Anonymize this candidate?",
      message: `GDPR right-to-forget: ${c.name}'s personal details will be anonymized (name, email, phone, resume, communications). This cannot be undone.`,
      destructive: true,
      confirmText: "Anonymize",
    });
    if (!ok) return;
    try {
      await api.post(endpoints.recruitmentExt.gdprForget(c._id));
      toast.success("Candidate anonymized per GDPR");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <PageHeader title="Talent Pool" subtitle="Promising candidates kept warm for future openings" icon={<PeopleOutlineIcon />} />

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <TextField size="small" label="Skill filter" value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} />
        <TextField size="small" label="Tag filter" value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} />
        <Button variant="outlined" onClick={load}>Apply filters</Button>
      </Stack>

      {loading ? (
        <Typography>Loading…</Typography>
      ) : candidates.length === 0 ? (
        <EmptyState title="Talent pool is empty" description="Add promising candidates to the talent pool from their profile to keep them warm." />
      ) : (
        <Stack spacing={1}>
          {candidates.map((c) => (
            <Card key={c._id} variant="outlined">
              <CardContent sx={{ display: "flex", alignItems: "center", gap: 2, py: "12px !important" }}>
                <Avatar>{(c.name || "A").slice(0, 1)}</Avatar>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="subtitle2"><b>{c.name}</b></Typography>
                    <Typography variant="caption" color="text.secondary">{c.email}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mt: 0.5 }}>
                    {(c.tags || []).map((t) => <Chip key={t} size="small" label={t} variant="outlined" />)}
                    {(c.skills || []).slice(0, 4).map((s) => <Chip key={s} size="small" label={s} color="primary" variant="outlined" />)}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                    {c.currentCompany && `From ${c.currentCompany} · `}
                    {c.experience != null && `${c.experience}y exp · `}
                    Added to pool {c.talentPoolAddedAt ? new Date(c.talentPoolAddedAt).toLocaleDateString() : "—"}
                  </Typography>
                  {c.talentPoolNotes && (
                    <Typography variant="caption" sx={{ display: "block", fontStyle: "italic", mt: 0.5 }}>
                      "{c.talentPoolNotes}"
                    </Typography>
                  )}
                </Box>
                <Stack alignItems="flex-end">
                  <Rating value={c.rating || 0} size="small" readOnly />
                  <Stack direction="row" spacing={0.5}>
                    <Button size="small" onClick={() => { setRateTarget(c); setRateForm({ rating: c.rating || 0, tags: (c.tags || []).join(", ") }); }}>
                      Rate & tag
                    </Button>
                    <IconButton size="small" color="error" title="GDPR anonymize" onClick={() => gdprDelete(c)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog open={!!rateTarget} onClose={() => setRateTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Rate & tag: {rateTarget?.name}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">Rating</Typography>
              <Rating
                value={Number(rateForm.rating)}
                onChange={(_, v) => setRateForm({ ...rateForm, rating: v || 0 })}
                icon={<StarIcon fontSize="inherit" />}
              />
            </Box>
            <TextField
              fullWidth label="Tags (comma-separated)"
              placeholder="senior, culture-fit, referred, diverse"
              value={rateForm.tags} onChange={(e) => setRateForm({ ...rateForm, tags: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRateTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveRating}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
