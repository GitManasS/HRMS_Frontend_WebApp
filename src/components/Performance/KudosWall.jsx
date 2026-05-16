import React, { useEffect, useState } from "react";
import { Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, IconButton, LinearProgress, MenuItem, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import AddIcon from "@mui/icons-material/Add";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import StarIcon from "@mui/icons-material/Star";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, CardSkeleton, EmptyState } from "../ui";
import { useAuth } from "../../context/AuthContext";

const VALUE_COLORS = { teamwork: "primary", innovation: "secondary", ownership: "warning", impact: "success", learning: "info", customer_focus: "error" };

export default function KudosWall() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [items, setItems] = useState([]);
  const [leaderboard, setLeaderboard] = useState({ topRecipients: [], topSenders: [] });
  const [myPoints, setMyPoints] = useState({ totalEarned: 0, totalRedeemed: 0, available: 0, items: [] });
  const [period, setPeriod] = useState("month");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ toEmployeeId: "", message: "", value: "teamwork" });

  const load = async () => {
    setLoading(true);
    try {
      const [feed, lb, mp] = await Promise.all([
        api.get("/api/performance/kudos?limit=50"),
        api.get(`${endpoints.performance.kudosLeaderboard}?period=${period}`),
        api.get(endpoints.performance.kudosMyPoints),
      ]);
      setItems(feed.data.data || []);
      setLeaderboard(lb.data.data || { topRecipients: [], topSenders: [] });
      setMyPoints(mp.data.data || { totalEarned: 0, totalRedeemed: 0, available: 0, items: [] });
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [period]);

  const send = async () => {
    if (!form.toEmployeeId || !form.message) return toast.error("Recipient and message required");
    try {
      await api.post("/api/performance/kudos", form);
      toast.success("Kudos sent!");
      setOpen(false); setForm({ toEmployeeId: "", message: "", value: "teamwork" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const react = async (id, emoji) => {
    try { await api.post(`/api/performance/kudos/${id}/react`, { emoji }); load(); } catch {}
  };

  const renderFeed = () => (
    <Grid container spacing={2}>
      {loading ? Array.from({ length: 6 }).map((_, i) => (
        <Grid item xs={12} sm={6} md={4} key={i}><CardSkeleton /></Grid>
      )) : items.length === 0 ? (
        <Grid item xs={12}><EmptyState title="No kudos yet" description="Be the first to appreciate a teammate" /></Grid>
      ) : items.map((k) => (
        <Grid item xs={12} sm={6} md={4} key={k._id}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <Avatar sx={{ bgcolor: "primary.main" }}>{(k.fromName || "").slice(0, 1)}</Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2"><b>{k.fromName}</b> appreciated <b>{k.toName}</b></Typography>
                  <Typography variant="caption" color="text.secondary">{new Date(k.createdAt).toLocaleDateString()}</Typography>
                </Box>
                <Chip size="small" label={k.value?.replace("_", " ")} color={VALUE_COLORS[k.value] || "default"} />
              </Stack>
              <Typography sx={{ mt: 2, fontStyle: "italic", whiteSpace: "pre-wrap" }}>"{k.message}"</Typography>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
                <StarIcon sx={{ fontSize: 14, color: "warning.main" }} />
                <Typography variant="caption" color="text.secondary">{k.points || 10} points</Typography>
              </Stack>
              <Divider sx={{ my: 1.5 }} />
              <Stack direction="row" spacing={0.5}>
                {["👏", "🎉", "❤️", "🚀"].map((e) => (
                  <IconButton key={e} size="small" onClick={() => react(k._id, e)} sx={{ fontSize: 16 }}>{e}</IconButton>
                ))}
                <Box sx={{ flex: 1 }} />
                <Typography variant="caption" color="text.secondary">{k.reactions?.length || 0} reactions</Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const renderLeaderboard = () => (
    <Box>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        {["week", "month", "quarter", "year"].map((p) => (
          <Chip key={p} label={p} color={period === p ? "primary" : "default"}
            onClick={() => setPeriod(p)} sx={{ textTransform: "capitalize" }} />
        ))}
      </Stack>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>🏆 Top Recipients</Typography>
              {leaderboard.topRecipients.length === 0 && <Typography color="text.secondary">No kudos in this period.</Typography>}
              {leaderboard.topRecipients.slice(0, 10).map((r, i) => (
                <Stack key={r._id} direction="row" alignItems="center" spacing={2} sx={{ py: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                  <Typography variant="h6" sx={{ width: 28, color: i < 3 ? "warning.main" : "text.secondary" }}>#{i + 1}</Typography>
                  <Avatar sx={{ width: 32, height: 32 }}>{(r.name || r._id).slice(0, 1)}</Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2"><b>{r.name || r._id}</b></Typography>
                    <Typography variant="caption" color="text.secondary">{r.kudosCount} kudos</Typography>
                  </Box>
                  <Chip size="small" color="warning" icon={<StarIcon />} label={`${r.totalPoints} pts`} />
                </Stack>
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>💝 Top Senders</Typography>
              {leaderboard.topSenders.length === 0 && <Typography color="text.secondary">Be the first sender!</Typography>}
              {leaderboard.topSenders.slice(0, 10).map((r, i) => (
                <Stack key={r._id} direction="row" alignItems="center" spacing={2} sx={{ py: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                  <Typography variant="h6" sx={{ width: 28, color: i < 3 ? "secondary.main" : "text.secondary" }}>#{i + 1}</Typography>
                  <Avatar sx={{ width: 32, height: 32 }}>{(r.name || r._id).slice(0, 1)}</Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2"><b>{r.name || r._id}</b></Typography>
                  </Box>
                  <Chip size="small" variant="outlined" label={`${r.given} given`} />
                </Stack>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  const renderMyPoints = () => (
    <Box>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card><CardContent sx={{ textAlign: "center" }}>
            <Typography variant="overline" color="text.secondary">Total earned</Typography>
            <Typography variant="h3" color="warning.main">{myPoints.totalEarned}</Typography>
            <LinearProgress variant="determinate" value={100} sx={{ mt: 1 }} />
          </CardContent></Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card><CardContent sx={{ textAlign: "center" }}>
            <Typography variant="overline" color="text.secondary">Available</Typography>
            <Typography variant="h3" color="success.main">{myPoints.available}</Typography>
            <Typography variant="caption" color="text.secondary">Redeemable now</Typography>
          </CardContent></Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card><CardContent sx={{ textAlign: "center" }}>
            <Typography variant="overline" color="text.secondary">Redeemed</Typography>
            <Typography variant="h3" color="text.secondary">{myPoints.totalRedeemed}</Typography>
          </CardContent></Card>
        </Grid>
      </Grid>
      <Typography variant="h6" gutterBottom>Your Kudos History</Typography>
      {myPoints.items.length === 0 ? (
        <EmptyState title="No kudos earned yet" description="When teammates appreciate you, they'll appear here." />
      ) : (
        <Stack spacing={1}>
          {myPoints.items.map((k) => (
            <Card key={k._id} variant="outlined">
              <CardContent sx={{ display: "flex", alignItems: "center", gap: 2, py: "12px !important" }}>
                <Avatar>{(k.fromName || "").slice(0, 1)}</Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2"><b>{k.fromName}</b> · {new Date(k.createdAt).toLocaleDateString()}</Typography>
                  <Typography variant="caption" color="text.secondary">{k.message}</Typography>
                </Box>
                <Chip size="small" icon={<StarIcon />} color={k.redeemedAt ? "default" : "warning"} label={`${k.points || 10} pts`} />
                {k.redeemedAt && <Chip size="small" label="Redeemed" color="success" variant="outlined" />}
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );

  return (
    <Box p={3}>
      <PageHeader title="Kudos Wall" subtitle="Appreciation and shout-outs from your team" icon={<EmojiEmotionsIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Give Kudos</Button>]} />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Feed" icon={<EmojiEmotionsIcon />} iconPosition="start" />
        <Tab label="Leaderboard" icon={<EmojiEventsIcon />} iconPosition="start" />
        <Tab label={`My Points (${myPoints.available})`} icon={<StarIcon />} iconPosition="start" />
      </Tabs>

      {tab === 0 && renderFeed()}
      {tab === 1 && renderLeaderboard()}
      {tab === 2 && renderMyPoints()}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Give Kudos</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField size="small" fullWidth label="Recipient Employee ID" value={form.toEmployeeId} onChange={(e) => setForm({ ...form, toEmployeeId: e.target.value })} />
            <TextField size="small" select fullWidth label="Value" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })}>
              {Object.keys(VALUE_COLORS).map((v) => <MenuItem key={v} value={v}>{v.replace("_", " ")}</MenuItem>)}
              <MenuItem value="other">Other</MenuItem>
            </TextField>
            <TextField size="small" fullWidth multiline rows={4} label="Your message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={send}>Send Kudos</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
