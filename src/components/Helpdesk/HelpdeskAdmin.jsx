import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Grid, IconButton, LinearProgress, MenuItem, Stack, Switch, Tab, Tabs,
  TextField, Typography,
} from "@mui/material";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, StatCard, useConfirm } from "../ui";

const CATEGORIES = ["payroll", "attendance", "leave", "it_support", "hr_policy", "onboarding", "benefits", "asset", "other"];

export default function HelpdeskAdmin() {
  const [tab, setTab] = useState(0);
  const [slaPolicies, setSlaPolicies] = useState([]);
  const [canned, setCanned] = useState([]);
  const [csat, setCsat] = useState({ overallAverage: 0, totalRated: 0, byAgent: [] });
  const [loading, setLoading] = useState(true);
  const [slaDialog, setSlaDialog] = useState(null);
  const [cannedDialog, setCannedDialog] = useState(null);
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const [sla, cRes, csatRes] = await Promise.all([
        api.get(endpoints.helpdeskExt.slaPolicies),
        api.get(endpoints.helpdeskExt.canned),
        api.get(endpoints.helpdeskExt.csat),
      ]);
      setSlaPolicies(sla.data?.data || []);
      setCanned(cRes.data?.data || []);
      setCsat(csatRes.data?.data || { overallAverage: 0, totalRated: 0, byAgent: [] });
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const saveSla = async () => {
    try {
      await api.post(endpoints.helpdeskExt.slaPolicies, slaDialog);
      toast.success("SLA policy saved");
      setSlaDialog(null);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const saveCanned = async () => {
    try {
      await api.post(endpoints.helpdeskExt.canned, cannedDialog);
      toast.success("Canned response saved");
      setCannedDialog(null);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const deleteCanned = async (c) => {
    const ok = await confirm({ title: "Delete canned response?", message: c.name, destructive: true });
    if (!ok) return;
    try { await api.delete(`${endpoints.helpdeskExt.canned}/${c._id}`); load(); } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Helpdesk Admin"
        subtitle="SLA policies · canned responses · CSAT analytics"
        icon={<SupportAgentIcon />}
      />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label={`SLA policies (${slaPolicies.length})`} />
        <Tab label={`Canned responses (${canned.length})`} />
        <Tab label="CSAT dashboard" />
      </Tabs>

      {tab === 0 && (
        <Box>
          <Button variant="contained" size="small" startIcon={<AddIcon />} sx={{ mb: 2 }}
            onClick={() => setSlaDialog({
              category: "payroll",
              slaHours: { urgent: 4, high: 24, normal: 72, low: 168 },
              autoAssign: { enabled: false, strategy: "round_robin", agentIds: [] },
            })}>
            New SLA policy
          </Button>
          <Grid container spacing={2}>
            {slaPolicies.map((p) => (
              <Grid item xs={12} md={6} key={p._id}>
                <Card variant="outlined">
                  <CardContent>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Typography variant="h6">{p.category}</Typography>
                      {p.autoAssign?.enabled && <Chip size="small" label={`Auto-assign: ${p.autoAssign.strategy}`} color="success" />}
                    </Stack>
                    <Grid container spacing={1} sx={{ mt: 1 }}>
                      {["urgent", "high", "normal", "low"].map((p2) => (
                        <Grid item xs={3} key={p2}>
                          <Typography variant="caption" color="text.secondary" sx={{ textTransform: "capitalize" }}>{p2}</Typography>
                          <Typography variant="h6">{p.slaHours?.[p2] ?? "—"}h</Typography>
                        </Grid>
                      ))}
                    </Grid>
                    {p.autoAssign?.agentIds?.length > 0 && (
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mt: 1 }}>
                        {p.autoAssign.agentIds.map((a) => <Chip key={a} size="small" label={a} />)}
                      </Stack>
                    )}
                    <Button size="small" sx={{ mt: 1 }} onClick={() => setSlaDialog(p)}>Edit</Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {tab === 1 && (
        <Box>
          <Button variant="contained" size="small" startIcon={<AddIcon />} sx={{ mb: 2 }}
            onClick={() => setCannedDialog({ name: "", category: "", body: "" })}>
            New canned response
          </Button>
          <Stack spacing={1}>
            {canned.map((c) => (
              <Card key={c._id} variant="outlined">
                <CardContent sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2">{c.name} {c.category && <Chip size="small" label={c.category} sx={{ ml: 1 }} />}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>{c.body}</Typography>
                  </Box>
                  <Stack>
                    <Button size="small" onClick={() => setCannedDialog(c)}>Edit</Button>
                    <IconButton size="small" color="error" onClick={() => deleteCanned(c)}><DeleteIcon fontSize="small" /></IconButton>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Box>
      )}

      {tab === 2 && (
        <Box>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <StatCard label="Overall CSAT" value={`${csat.overallAverage}/5`} color="success.main" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <StatCard label="Total rated tickets" value={csat.totalRated} color="primary.main" />
            </Grid>
          </Grid>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Per-agent CSAT</Typography>
              {csat.byAgent.length === 0 ? (
                <Typography color="text.secondary">No rated tickets yet.</Typography>
              ) : (
                <Stack spacing={1}>
                  {csat.byAgent.map((a) => (
                    <Stack key={a.agent} direction="row" alignItems="center" spacing={2}>
                      <Box sx={{ width: 140 }}>
                        <Typography variant="body2"><b>{a.agent}</b></Typography>
                        <Typography variant="caption" color="text.secondary">
                          {a.resolvedCount} resolved · {a.ratingsCount} rated
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <LinearProgress variant="determinate" value={(a.averageRating / 5) * 100} sx={{ height: 10, borderRadius: 5 }} />
                      </Box>
                      <Typography variant="body2" sx={{ width: 60, textAlign: "right" }}>
                        <b>{a.averageRating}</b>/5
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Box>
      )}

      {/* SLA dialog */}
      <Dialog open={!!slaDialog} onClose={() => setSlaDialog(null)} fullWidth maxWidth="sm">
        <DialogTitle>{slaDialog?._id ? "Edit" : "New"} SLA policy</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField select fullWidth label="Category" value={slaDialog?.category || ""}
              onChange={(e) => setSlaDialog({ ...slaDialog, category: e.target.value })}>
              {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
            <Typography variant="subtitle2">SLA hours by priority</Typography>
            <Grid container spacing={1}>
              {["urgent", "high", "normal", "low"].map((p) => (
                <Grid item xs={6} key={p}>
                  <TextField fullWidth type="number" label={p} size="small"
                    value={slaDialog?.slaHours?.[p] ?? ""}
                    onChange={(e) => setSlaDialog({
                      ...slaDialog,
                      slaHours: { ...slaDialog.slaHours, [p]: Number(e.target.value) },
                    })} />
                </Grid>
              ))}
            </Grid>
            <Divider />
            <Typography variant="subtitle2">Auto-assignment</Typography>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Switch checked={slaDialog?.autoAssign?.enabled || false}
                onChange={(e) => setSlaDialog({
                  ...slaDialog,
                  autoAssign: { ...slaDialog.autoAssign, enabled: e.target.checked },
                })} />
              <Typography variant="body2">{slaDialog?.autoAssign?.enabled ? "Enabled" : "Disabled"}</Typography>
              {slaDialog?.autoAssign?.enabled && (
                <TextField select size="small" value={slaDialog.autoAssign.strategy || "round_robin"}
                  onChange={(e) => setSlaDialog({
                    ...slaDialog,
                    autoAssign: { ...slaDialog.autoAssign, strategy: e.target.value },
                  })}>
                  <MenuItem value="round_robin">Round robin</MenuItem>
                  <MenuItem value="least_loaded">Least loaded</MenuItem>
                  <MenuItem value="fixed">Fixed</MenuItem>
                </TextField>
              )}
            </Stack>
            {slaDialog?.autoAssign?.enabled && (
              <TextField fullWidth label="Agent employee IDs (comma-separated)"
                value={(slaDialog.autoAssign.agentIds || []).join(", ")}
                onChange={(e) => setSlaDialog({
                  ...slaDialog,
                  autoAssign: { ...slaDialog.autoAssign, agentIds: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) },
                })} />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSlaDialog(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveSla}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Canned response dialog */}
      <Dialog open={!!cannedDialog} onClose={() => setCannedDialog(null)} fullWidth maxWidth="sm">
        <DialogTitle>{cannedDialog?._id ? "Edit" : "New"} canned response</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField fullWidth label="Name" value={cannedDialog?.name || ""}
              onChange={(e) => setCannedDialog({ ...cannedDialog, name: e.target.value })} />
            <TextField select fullWidth label="Category (optional)" value={cannedDialog?.category || ""}
              onChange={(e) => setCannedDialog({ ...cannedDialog, category: e.target.value })}>
              <MenuItem value="">(any)</MenuItem>
              {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
            <TextField fullWidth multiline rows={6} label="Reply body" value={cannedDialog?.body || ""}
              onChange={(e) => setCannedDialog({ ...cannedDialog, body: e.target.value })}
              helperText="Use placeholders like {{employeeName}} that'll be substituted on insert." />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCannedDialog(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveCanned}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
