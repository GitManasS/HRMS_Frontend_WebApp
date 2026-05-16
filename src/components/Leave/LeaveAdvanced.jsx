import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, MenuItem, Stack, Tab, Tabs, TextField, Typography,
} from "@mui/material";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import PaidIcon from "@mui/icons-material/Paid";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState, StatusChip, StatCard } from "../ui";
import { useAuth } from "../../context/AuthContext";

export default function LeaveAdvanced() {
  const { hasRole } = useAuth();
  const isHR = hasRole && hasRole("admin", "hr");
  const [tab, setTab] = useState(0);
  const [types, setTypes] = useState([]);
  const [compOff, setCompOff] = useState({ available: 0, entries: [] });
  const [encashments, setEncashments] = useState([]);
  const [encashDialogOpen, setEncashDialogOpen] = useState(false);
  const [encashForm, setEncashForm] = useState({ leaveType: "", days: 1, reason: "" });
  const [grantDialogOpen, setGrantDialogOpen] = useState(false);
  const [grantForm, setGrantForm] = useState({ employeeId: "", earnedOn: new Date().toISOString().slice(0, 10), days: 1, source: "manual", notes: "" });

  const load = async () => {
    try {
      const [t, co, enc] = await Promise.all([
        api.get(endpoints.leave.types),
        api.get(endpoints.leave.compOffBalance),
        api.get("/api/leave/encashment").catch(() => ({ data: { data: [] } })),
      ]);
      setTypes((t.data?.data || []).filter((lt) => lt.active !== false));
      setCompOff(co.data?.data || { available: 0, entries: [] });
      setEncashments(enc.data?.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };
  useEffect(() => { load(); }, []);

  const submitEncashment = async () => {
    if (!encashForm.leaveType || !encashForm.days) return toast.error("Leave type and days required");
    try {
      await api.post(endpoints.leave.encashment, encashForm);
      toast.success("Encashment request submitted");
      setEncashDialogOpen(false);
      setEncashForm({ leaveType: "", days: 1, reason: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const grantCompOff = async () => {
    if (!grantForm.employeeId) return toast.error("Employee ID required");
    try {
      await api.post(endpoints.leave.compOffGrant, grantForm);
      toast.success("Comp-off granted");
      setGrantDialogOpen(false);
      setGrantForm({ employeeId: "", earnedOn: new Date().toISOString().slice(0, 10), days: 1, source: "manual", notes: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const encashableTypes = types.filter((t) => t.encashmentEnabled);

  return (
    <Box p={3}>
      <PageHeader
        title="Advanced Leave"
        subtitle="Encash unused leave, track comp-off balances, and manage leave-in-lieu"
        icon={<BeachAccessIcon />}
      />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<SwapHorizIcon />} label="Comp-off available" value={`${compOff.available} days`} color="success.main" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<PaidIcon />} label="Pending encashments" value={encashments.filter((e) => e.status === "pending").length} color="warning.main" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<EventAvailableIcon />} label="Encashable types" value={encashableTypes.length} color="primary.main" />
        </Grid>
      </Grid>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Comp-off balance" />
        <Tab label="Encashment requests" />
        <Tab label="Accrual formulas" />
      </Tabs>

      {tab === 0 && (
        <Box>
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            {isHR && (
              <Button variant="contained" size="small" onClick={() => setGrantDialogOpen(true)}>
                Grant comp-off
              </Button>
            )}
          </Stack>
          {compOff.entries.length === 0 ? (
            <EmptyState title="No comp-off entries" description="Comp-off appears here when you work holidays/weekends or HR grants it manually." />
          ) : (
            <Stack spacing={1}>
              {compOff.entries.map((e) => (
                <Card key={e._id} variant="outlined">
                  <CardContent sx={{ py: "12px !important", display: "flex", alignItems: "center", gap: 2 }}>
                    <StatusChip status={e.status} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2"><b>{e.days} day(s)</b> — {e.source.replace("_", " ")}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Earned {new Date(e.earnedOn).toLocaleDateString()} · Expires {new Date(e.expiresAt).toLocaleDateString()}
                        {e.notes && ` · ${e.notes}`}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Box>
      )}

      {tab === 1 && (
        <Box>
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <Button variant="contained" size="small" onClick={() => setEncashDialogOpen(true)}
              disabled={encashableTypes.length === 0}>
              Request encashment
            </Button>
          </Stack>
          {encashableTypes.length === 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>No leave types are currently encashable. Contact HR.</Alert>
          )}
          {encashments.length === 0 ? (
            <EmptyState title="No encashment requests" description="Your encashment history shows up here." />
          ) : (
            <Stack spacing={1}>
              {encashments.map((e) => (
                <Card key={e._id} variant="outlined">
                  <CardContent sx={{ py: "12px !important" }}>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <StatusChip status={e.status} />
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2"><b>{e.daysRequested} days</b> of {e.leaveType} · ₹{e.amount?.toLocaleString()}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Requested {new Date(e.requestedAt || e.createdAt).toLocaleDateString()}
                          {e.reason && ` · ${e.reason}`}
                        </Typography>
                      </Box>
                      <Chip size="small" label={`@ ₹${e.ratePerDay}/day`} variant="outlined" />
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Box>
      )}

      {tab === 2 && (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            How your leave balance accrues each month — set by your HR team.
          </Typography>
          <Grid container spacing={2}>
            {types.map((t) => (
              <Grid item xs={12} md={6} key={t._id}>
                <Card variant="outlined">
                  <CardContent>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="h6">{t.name}</Typography>
                      {t.encashmentEnabled && <Chip size="small" label="Encashable" color="success" />}
                      {t.isCompOff && <Chip size="small" label="Comp-off" color="warning" />}
                      {t.sandwichEnabled && <Chip size="small" label="Sandwich" color="info" />}
                    </Stack>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Annual: {t.annualAllowance || t.defaultDays || 0} days
                      {t.carryForwardEnabled && ` · Carry forward up to ${t.carryForwardMaxDays}`}
                    </Typography>
                    {t.accrualFormulaNote && (
                      <Alert severity="info" sx={{ mt: 1 }} icon={false}>
                        <Typography variant="caption">{t.accrualFormulaNote}</Typography>
                      </Alert>
                    )}
                    {t.description && (
                      <Typography variant="body2" sx={{ mt: 1 }}>{t.description}</Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Encashment request dialog */}
      <Dialog open={encashDialogOpen} onClose={() => setEncashDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Request Leave Encashment</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField select fullWidth label="Leave type" value={encashForm.leaveType}
              onChange={(e) => setEncashForm({ ...encashForm, leaveType: e.target.value })}>
              {encashableTypes.map((t) => (
                <MenuItem key={t._id} value={t.code || t.name}>
                  {t.name} (₹{t.encashmentRatePerDay || "auto"}/day)
                </MenuItem>
              ))}
            </TextField>
            <TextField fullWidth type="number" label="Days to encash" value={encashForm.days}
              onChange={(e) => setEncashForm({ ...encashForm, days: Number(e.target.value) })}
              inputProps={{ min: 1 }} />
            <TextField fullWidth multiline rows={2} label="Reason (optional)" value={encashForm.reason}
              onChange={(e) => setEncashForm({ ...encashForm, reason: e.target.value })} />
            <Alert severity="info">
              Encashment requests are reviewed by HR. On approval, the amount is paid in the next payroll cycle and deducted from your leave balance.
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEncashDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitEncashment}>Submit request</Button>
        </DialogActions>
      </Dialog>

      {/* HR: Grant comp-off dialog */}
      <Dialog open={grantDialogOpen} onClose={() => setGrantDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Grant Comp-off</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField fullWidth label="Employee ID" value={grantForm.employeeId}
              onChange={(e) => setGrantForm({ ...grantForm, employeeId: e.target.value })} />
            <TextField fullWidth type="date" label="Earned on" value={grantForm.earnedOn}
              onChange={(e) => setGrantForm({ ...grantForm, earnedOn: e.target.value })}
              InputLabelProps={{ shrink: true }} />
            <TextField fullWidth type="number" label="Days" value={grantForm.days}
              onChange={(e) => setGrantForm({ ...grantForm, days: Number(e.target.value) })}
              inputProps={{ min: 0.5, step: 0.5 }} />
            <TextField select fullWidth label="Source" value={grantForm.source}
              onChange={(e) => setGrantForm({ ...grantForm, source: e.target.value })}>
              <MenuItem value="overtime">Overtime converted</MenuItem>
              <MenuItem value="holiday_work">Worked on a holiday</MenuItem>
              <MenuItem value="weekend_work">Worked on a weekend</MenuItem>
              <MenuItem value="manual">Manual grant</MenuItem>
            </TextField>
            <TextField fullWidth multiline rows={2} label="Notes" value={grantForm.notes}
              onChange={(e) => setGrantForm({ ...grantForm, notes: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGrantDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={grantCompOff}>Grant</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
