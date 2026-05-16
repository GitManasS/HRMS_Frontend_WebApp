import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete, Box, Button, CircularProgress, Grid, MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import WorkspacesOutlinedIcon from "@mui/icons-material/WorkspacesOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { PageHeader, SectionCard } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PRIORITY_META } from "./pmUtils";

const COLOR_SWATCHES = ["#6C50BF", "#0EA5E9", "#10B981", "#F59E0B", "#EF4444", "#EC4899", "#8B5CF6", "#14B8A6", "#F97316"];

export default function NewProject() {
  const nav = useNavigate();
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    name: "", code: "", description: "", objective: "",
    priority: "medium", status: "planning",
    teamIds: [], leadId: "", sponsorId: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
    plannedBudget: 0, color: "#6C50BF",
    tags: [],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get(endpoints.pm.teams), api.get(endpoints.employees.list)])
      .then(([t, e]) => {
        setTeams(t.data?.teams || []);
        setEmployees(Array.isArray(e.data) ? e.data : e.data?.data || []);
      });
  }, []);

  const teamOpts = useMemo(() => teams.map((t) => ({ id: t._id, label: `${t.code} — ${t.name}`, ref: t })), [teams]);

  const save = async () => {
    if (!form.name.trim()) return toast.error("Name required");
    setSaving(true);
    try {
      const payload = { ...form, teamIds: form.teamIds.map((t) => t.id || t) };
      if (!payload.code) delete payload.code;
      const res = await api.post(endpoints.pm.projects, payload);
      toast.success("Project created");
      nav(`/projects/${res.data?.project?._id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setSaving(false); }
  };

  return (
    <Box p={3}>
      <PageHeader
        title="New Project"
        subtitle="Define scope, teams, and timeline"
        icon={<WorkspacesOutlinedIcon />}
        actions={[<Button key="back" startIcon={<ArrowBackIcon />} onClick={() => nav(-1)}>Back</Button>]}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <SectionCard title="Project Details" accent="#6C50BF" sx={{ mb: 3 }}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5}>
                <TextField fullWidth label="Code (optional)" placeholder="e.g. PRJ-004" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} helperText="Auto-generated if empty" />
                <TextField fullWidth label="Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              </Stack>
              <TextField fullWidth multiline minRows={2} label="Objective" placeholder="One-line objective describing the outcome" value={form.objective} onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))} />
              <TextField fullWidth multiline minRows={3} label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
              <Autocomplete
                multiple options={teamOpts} value={form.teamIds}
                onChange={(_, v) => setForm((f) => ({ ...f, teamIds: v }))}
                getOptionLabel={(o) => o.label}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                renderInput={(p) => <TextField {...p} label="Teams involved" placeholder="Add teams" />}
              />
            </Stack>
          </SectionCard>

          <SectionCard title="Timeline" accent="#F9BC06">
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="date" label="Start date" InputLabelProps={{ shrink: true }} value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="date" label="End date" InputLabelProps={{ shrink: true }} value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} inputProps={{ min: form.startDate }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="number" label="Planned budget (₹)" value={form.plannedBudget} onChange={(e) => setForm((f) => ({ ...f, plannedBudget: Number(e.target.value) || 0 }))} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField select fullWidth label="Status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                  {["planning", "active", "on_hold", "completed", "cancelled"].map((s) => <MenuItem key={s} value={s} sx={{ textTransform: "capitalize" }}>{s.replace("_", " ")}</MenuItem>)}
                </TextField>
              </Grid>
            </Grid>
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={4}>
          <Box sx={{ position: { md: "sticky" }, top: { md: 88 } }}>
            <SectionCard title="Ownership" accent="#39C645" sx={{ mb: 3 }}>
              <Stack spacing={2}>
                <TextField select fullWidth label="Project Lead" value={form.leadId} onChange={(e) => setForm((f) => ({ ...f, leadId: e.target.value }))}>
                  <MenuItem value="">Unassigned</MenuItem>
                  {employees.map((e) => <MenuItem key={e.employeeid} value={e.employeeid}>{e.name} ({e.employeeid})</MenuItem>)}
                </TextField>
                <TextField select fullWidth label="Sponsor (optional)" value={form.sponsorId} onChange={(e) => setForm((f) => ({ ...f, sponsorId: e.target.value }))}>
                  <MenuItem value="">None</MenuItem>
                  {employees.map((e) => <MenuItem key={e.employeeid} value={e.employeeid}>{e.name} ({e.employeeid})</MenuItem>)}
                </TextField>
                <TextField select fullWidth label="Priority" value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}>
                  {Object.entries(PRIORITY_META).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
                </TextField>
                <Box>
                  <Typography sx={{ fontSize: 11, fontWeight: 600, mb: 0.75, color: "text.secondary", textTransform: "uppercase", letterSpacing: 0.5 }}>Color</Typography>
                  <Stack direction="row" spacing={0.75}>
                    {COLOR_SWATCHES.map((c) => (
                      <Box
                        key={c} onClick={() => setForm((f) => ({ ...f, color: c }))}
                        sx={{
                          width: 28, height: 28, borderRadius: 1.5, bgcolor: c, cursor: "pointer",
                          border: "2px solid", borderColor: form.color === c ? "text.primary" : "transparent",
                          transition: "all 0.15s",
                        }}
                      />
                    ))}
                  </Stack>
                </Box>
                <Autocomplete
                  multiple freeSolo options={[]}
                  value={form.tags}
                  onChange={(_, v) => setForm((f) => ({ ...f, tags: v }))}
                  renderInput={(p) => <TextField {...p} label="Tags" placeholder="Add tag" size="small" />}
                />
              </Stack>
            </SectionCard>

            <Button
              variant="contained" size="large" fullWidth
              startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveOutlinedIcon />}
              onClick={save} disabled={saving || !form.name.trim()}
            >
              {saving ? "Creating…" : "Create Project"}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
