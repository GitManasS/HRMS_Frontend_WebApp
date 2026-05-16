import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, Divider, FormControlLabel, Grid, MenuItem,
  Slider, Stack, Switch, TextField, Typography,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import NotificationsOffIcon from "@mui/icons-material/NotificationsOff";
import SaveIcon from "@mui/icons-material/Save";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader } from "../ui";

const EVENT_KINDS = [
  { key: "leave.submitted", label: "Leave request submitted" },
  { key: "leave.approved", label: "Leave request approved" },
  { key: "leave.rejected", label: "Leave request rejected" },
  { key: "attendance.regularization", label: "Attendance regularization" },
  { key: "reimbursement.approved", label: "Reimbursement approved" },
  { key: "reimbursement.paid", label: "Reimbursement paid" },
  { key: "overtime.approved", label: "Overtime approved" },
  { key: "announcement.posted", label: "New announcement" },
  { key: "kudos.received", label: "Kudos received" },
  { key: "review.assigned", label: "Review / 360 assignment" },
  { key: "goal.progress", label: "Goal progress updates" },
  { key: "pip.update", label: "PIP updates" },
  { key: "ticket.assigned", label: "Ticket assigned to me" },
  { key: "ticket.status", label: "Ticket status change" },
  { key: "document.expiry", label: "Document expiry reminders" },
  { key: "training.due", label: "Training deadline reminders" },
  { key: "onboarding.task", label: "Onboarding tasks" },
  { key: "letter.issued", label: "Letter issued" },
];

const DEFAULT_CHANNEL = { inApp: true, email: true, push: true };

export default function NotificationPreferences() {
  const [prefs, setPrefs] = useState({
    digestFrequency: "realtime",
    byKind: {},
    quietHours: { enabled: false, startHour: 20, endHour: 8 },
    snoozedUntil: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.notifications.preferences);
      const data = res.data?.data || {};
      setPrefs({
        digestFrequency: data.digestFrequency || "realtime",
        byKind: data.byKind || {},
        quietHours: data.quietHours || { enabled: false, startHour: 20, endHour: 8 },
        snoozedUntil: data.snoozedUntil || null,
      });
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const getChannel = (kind) => ({ ...DEFAULT_CHANNEL, ...(prefs.byKind?.[kind] || {}) });

  const setChannel = (kind, channel, value) => {
    setPrefs((p) => ({
      ...p,
      byKind: { ...p.byKind, [kind]: { ...getChannel(kind), [channel]: value } },
    }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.put(endpoints.notifications.preferences, {
        digestFrequency: prefs.digestFrequency,
        byKind: prefs.byKind,
        quietHours: prefs.quietHours,
      });
      toast.success("Preferences saved");
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setSaving(false); }
  };

  const snooze = async (hours) => {
    try {
      await api.post(endpoints.notifications.snooze, { durationHours: hours });
      toast.success(`Notifications snoozed for ${hours}h`);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const unsnooze = async () => {
    try {
      await api.post(endpoints.notifications.snooze, { durationHours: 0 });
      toast.success("Snooze cleared");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const snoozeActive = prefs.snoozedUntil && new Date(prefs.snoozedUntil) > new Date();

  return (
    <Box p={3}>
      <PageHeader
        title="Notification Preferences"
        subtitle="Control what gets to you, when, and on which channel"
        icon={<NotificationsIcon />}
        actions={[
          <Button key="save" variant="contained" startIcon={<SaveIcon />} onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>,
        ]}
      />

      {snoozeActive && (
        <Alert severity="warning" sx={{ mb: 2 }} icon={<NotificationsOffIcon />}
          action={<Button size="small" onClick={unsnooze}>Unsnooze</Button>}>
          Notifications are snoozed until <b>{new Date(prefs.snoozedUntil).toLocaleString()}</b>.
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Delivery frequency</Typography>
              <TextField
                select fullWidth size="small" value={prefs.digestFrequency}
                onChange={(e) => setPrefs({ ...prefs, digestFrequency: e.target.value })}
              >
                <MenuItem value="realtime">Real-time (as they happen)</MenuItem>
                <MenuItem value="daily">Daily digest (once per day)</MenuItem>
                <MenuItem value="weekly">Weekly digest (Monday summary)</MenuItem>
              </TextField>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                Digest applies to email only; in-app notifications are always real-time.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Quiet hours</Typography>
              <FormControlLabel
                control={<Switch checked={prefs.quietHours.enabled}
                  onChange={(e) => setPrefs({ ...prefs, quietHours: { ...prefs.quietHours, enabled: e.target.checked } })} />}
                label="Don't notify me outside work hours"
              />
              {prefs.quietHours.enabled && (
                <Box sx={{ px: 2, mt: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Start {prefs.quietHours.startHour}:00 → End {prefs.quietHours.endHour}:00
                  </Typography>
                  <Slider
                    value={[prefs.quietHours.startHour, prefs.quietHours.endHour]}
                    onChange={(_, v) => setPrefs({ ...prefs, quietHours: { ...prefs.quietHours, startHour: v[0], endHour: v[1] } })}
                    valueLabelDisplay="auto"
                    min={0} max={23} step={1}
                  />
                </Box>
              )}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>Snooze everything</Typography>
              <Stack direction="row" spacing={1}>
                {[1, 4, 8, 24].map((h) => (
                  <Button key={h} size="small" variant="outlined" onClick={() => snooze(h)}>
                    {h}h
                  </Button>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Per-event channels</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
            For each notification type, choose which channels deliver it. Defaults to all on.
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 80px", gap: 1, alignItems: "center" }}>
            <Box />
            <Typography variant="caption" color="text.secondary" align="center">In-App</Typography>
            <Typography variant="caption" color="text.secondary" align="center">Email</Typography>
            <Typography variant="caption" color="text.secondary" align="center">Push</Typography>
            {EVENT_KINDS.map((k) => {
              const ch = getChannel(k.key);
              return (
                <React.Fragment key={k.key}>
                  <Typography variant="body2">{k.label}</Typography>
                  <Switch size="small" checked={ch.inApp} onChange={(e) => setChannel(k.key, "inApp", e.target.checked)} />
                  <Switch size="small" checked={ch.email} onChange={(e) => setChannel(k.key, "email", e.target.checked)} />
                  <Switch size="small" checked={ch.push} onChange={(e) => setChannel(k.key, "push", e.target.checked)} />
                </React.Fragment>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
