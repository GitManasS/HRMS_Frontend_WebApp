import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete, Avatar, Box, Button, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, Grid, MenuItem, Stack, Tab, Tabs, TextField, Tooltip, Typography,
} from "@mui/material";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import LockPersonOutlinedIcon from "@mui/icons-material/LockPersonOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import PersonAddAltOutlinedIcon from "@mui/icons-material/PersonAddAltOutlined";
import CloseIcon from "@mui/icons-material/Close";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { PageHeader, SectionCard, StatusChip, EmptyState } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";
import OrgHierarchy from "./OrgHierarchy";

const ACCESS_ROLES = [
  { role: "panelist", label: "Panelist (interviewer)", help: "Can see candidates + leave interview feedback" },
  { role: "recruiter", label: "Recruiter (full access)", help: "Same access as HR for this role" },
  { role: "viewer", label: "Viewer (read-only)", help: "Can see the job + candidate list; no edits" },
];

export default function JobDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [accessOpen, setAccessOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [j, c, e] = await Promise.all([
        api.get(endpoints.recruitment.jobById(id)),
        api.get(endpoints.recruitment.candidates, { params: { jobId: id } }),
        api.get(endpoints.employees.list),
      ]);
      setJob(j.data?.data);
      setCandidates(c.data?.data || []);
      setEmployees(Array.isArray(e.data) ? e.data : e.data?.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [id]);

  if (loading || !job) {
    return <Box p={3} display="flex" justifyContent="center"><CircularProgress /></Box>;
  }

  const canManage = !!job.canManageAccess;

  return (
    <Box p={3}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => nav("/recruitment/jobs")} sx={{ mb: 1 }}>
        All jobs
      </Button>

      <PageHeader
        title={job.title}
        subtitle={[job.department, job.location, job.workMode?.replace("_", " ")].filter(Boolean).join(" · ")}
        icon={<WorkOutlineIcon />}
        actions={[
          <StatusChip key="status" status={job.status} />,
          ...(canManage ? [
            <Button key="access" variant="outlined" startIcon={<LockPersonOutlinedIcon />} onClick={() => setAccessOpen(true)}>
              Manage access
            </Button>
          ] : []),
        ]}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <SectionCard title="About this role" accent="#6C50BF" sx={{ mb: 3 }}>
            {job.description && <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", mb: 2 }}>{job.description}</Typography>}
            {job.responsibilities?.length > 0 && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>Responsibilities</Typography>
                <Box component="ul" sx={{ pl: 2.5, m: 0, mt: 0.5 }}>
                  {job.responsibilities.map((r, i) => <Typography component="li" variant="body2" key={i}>{r}</Typography>)}
                </Box>
              </Box>
            )}
            {job.requirements?.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>Requirements</Typography>
                <Box component="ul" sx={{ pl: 2.5, m: 0, mt: 0.5 }}>
                  {job.requirements.map((r, i) => <Typography component="li" variant="body2" key={i}>{r}</Typography>)}
                </Box>
              </Box>
            )}
          </SectionCard>

          <SectionCard sx={{ mb: 3 }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
              <Tab label={`Candidates (${candidates.length})`} />
              <Tab label="Pipeline" />
            </Tabs>
            {tab === 0 && (
              candidates.length === 0 ? (
                <EmptyState title="No candidates yet" description="Applicants will appear here" compact />
              ) : (
                <Stack spacing={1}>
                  {candidates.map((c) => (
                    <Stack key={c._id} direction="row" alignItems="center" spacing={2}
                      sx={{ p: 1.5, borderRadius: 2, border: "1px solid", borderColor: "divider", "&:hover": { borderColor: "primary.main" }, cursor: "pointer" }}
                      onClick={() => nav(`/recruitment/jobs/${id}/candidates/${c._id}`)}
                    >
                      <Avatar sx={{ bgcolor: "primary.main" }}>{c.name?.[0]}</Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{c.name}</Typography>
                        <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                          {c.experience ? `${c.experience}y exp` : ""}{c.currentCompany ? ` · ${c.currentCompany}` : ""}
                        </Typography>
                      </Box>
                      <StatusChip status={c.stage} />
                      {c.panelists?.length > 0 && (
                        <Tooltip title={`${c.panelists.length} panelist(s)`}>
                          <Chip size="small" label={c.panelists.length} icon={<GroupOutlinedIcon />} />
                        </Tooltip>
                      )}
                    </Stack>
                  ))}
                </Stack>
              )
            )}
            {tab === 1 && (
              <PipelineSummary candidates={candidates} />
            )}
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={4}>
          <SectionCard title="Hiring team" accent="#39C645" sx={{ mb: 3 }}>
            {job.hiringManagerInfo && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>Hiring manager</Typography>
                <Stack direction="row" spacing={1.5} alignItems="center" mt={1}>
                  <Avatar src={job.hiringManagerInfo.profilePicture}>{job.hiringManagerInfo.name?.[0]}</Avatar>
                  <Box>
                    <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{job.hiringManagerInfo.name}</Typography>
                    <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                      {job.hiringManagerInfo.designation || job.hiringManagerInfo.role}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            )}
            {job.recruitersInfo?.length > 0 && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>Recruiters</Typography>
                <PeopleRow people={job.recruitersInfo} />
              </Box>
            )}
            {job.panelistsInfo?.length > 0 && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>
                  Panelists ({job.panelistsInfo.length})
                </Typography>
                <PeopleRow people={job.panelistsInfo} />
              </Box>
            )}
            {job.visibleToInfo?.length > 0 && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>
                  Additional viewers ({job.visibleToInfo.length})
                </Typography>
                <PeopleRow people={job.visibleToInfo} />
              </Box>
            )}
            {canManage && (
              <Button fullWidth size="small" variant="text" startIcon={<PersonAddAltOutlinedIcon />} onClick={() => setAccessOpen(true)}>
                Add people
              </Button>
            )}
          </SectionCard>

          <SectionCard title="Where this role sits" accent="#5C85FF">
            {job.hiringManager ? (
              <OrgHierarchy employeeId={job.hiringManager} title={null} />
            ) : (
              <Typography variant="body2" color="text.secondary">
                Assign a hiring manager to see the team context.
              </Typography>
            )}
          </SectionCard>
        </Grid>
      </Grid>

      {accessOpen && (
        <ManageAccessDialog
          job={job} employees={employees}
          onClose={(reload) => { setAccessOpen(false); if (reload) load(); }}
        />
      )}
    </Box>
  );
}

function PeopleRow({ people }) {
  return (
    <Stack direction="row" spacing={0.5} mt={1} flexWrap="wrap" useFlexGap>
      {people.slice(0, 10).map((p) => (
        <Tooltip key={p.employeeid} title={`${p.name} — ${p.designation || p.role || ""}`}>
          <Chip
            size="small" avatar={<Avatar src={p.profilePicture}>{p.name?.[0]}</Avatar>}
            label={p.name} sx={{ height: 28 }}
          />
        </Tooltip>
      ))}
      {people.length > 10 && <Chip size="small" label={`+${people.length - 10}`} sx={{ height: 28 }} />}
    </Stack>
  );
}

function PipelineSummary({ candidates }) {
  const stages = ["applied", "screening", "interview", "offer", "hired", "rejected", "withdrawn"];
  const counts = Object.fromEntries(stages.map((s) => [s, candidates.filter((c) => c.stage === s).length]));
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {stages.map((s) => (
        <Box key={s} sx={{ minWidth: 110, p: 1.5, borderRadius: 2, border: "1px solid", borderColor: "divider", textAlign: "center" }}>
          <Typography sx={{ fontSize: 22, fontWeight: 800, color: counts[s] > 0 ? "primary.main" : "text.disabled" }}>{counts[s]}</Typography>
          <Typography variant="caption" sx={{ textTransform: "capitalize" }}>{s}</Typography>
        </Box>
      ))}
    </Stack>
  );
}

function ManageAccessDialog({ job, employees, onClose }) {
  const [role, setRole] = useState("panelist");
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [hiringManagerId, setHiringManagerId] = useState(job.hiringManager || "");

  const options = useMemo(
    () => employees.map((e) => ({ id: e.employeeid, label: `${e.name} (${e.employeeid})` })),
    [employees]
  );
  const currentForRole = {
    panelist: job.panelistsInfo || [],
    recruiter: job.recruitersInfo || [],
    viewer: job.visibleToInfo || [],
  }[role] || [];

  const grant = async () => {
    if (!selected.length) return toast.error("Pick at least one employee to grant access");
    setSaving(true);
    try {
      await api.patch(endpoints.recruitment.jobAccess(job._id), {
        grant: { role, employeeIds: selected.map((s) => s.id) },
      });
      toast.success(`Access granted to ${selected.length} ${selected.length === 1 ? "person" : "people"}`);
      setSelected([]);
      onClose(true);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setSaving(false); }
  };

  const revoke = async (employeeId) => {
    setSaving(true);
    try {
      await api.patch(endpoints.recruitment.jobAccess(job._id), {
        revoke: { role, employeeIds: [employeeId] },
      });
      toast.success("Access revoked");
      onClose(true);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setSaving(false); }
  };

  const saveHiringManager = async () => {
    setSaving(true);
    try {
      await api.patch(endpoints.recruitment.jobAccess(job._id), {
        hiringManager: hiringManagerId || null,
      });
      toast.success("Hiring manager updated");
      onClose(true);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setSaving(false); }
  };

  return (
    <Dialog open onClose={() => onClose(false)} maxWidth="sm" fullWidth>
      <DialogTitle>Manage access — {job.title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>

          {/* Hiring manager */}
          <Box>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>
              Hiring manager
            </Typography>
            <Stack direction="row" spacing={1} mt={0.5}>
              <TextField
                select fullWidth size="small" value={hiringManagerId}
                onChange={(e) => setHiringManagerId(e.target.value)}
              >
                <MenuItem value="">Unassigned</MenuItem>
                {options.map((o) => <MenuItem key={o.id} value={o.id}>{o.label}</MenuItem>)}
              </TextField>
              <Button variant="outlined" onClick={saveHiringManager} disabled={saving}>Save</Button>
            </Stack>
          </Box>

          <Divider />

          {/* Role selector */}
          <Box>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>
              Grant access as…
            </Typography>
            <TextField select fullWidth size="small" value={role} onChange={(e) => setRole(e.target.value)} sx={{ mt: 0.5 }}>
              {ACCESS_ROLES.map((r) => (
                <MenuItem key={r.role} value={r.role}>
                  <Box>
                    <Typography fontWeight={600} fontSize={13}>{r.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{r.help}</Typography>
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {/* Current list */}
          <Box>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}>
              Current {role}s ({currentForRole.length})
            </Typography>
            <Stack direction="row" spacing={0.5} mt={0.75} flexWrap="wrap" useFlexGap>
              {currentForRole.length === 0 && (
                <Typography variant="caption" color="text.disabled" fontStyle="italic">None yet</Typography>
              )}
              {currentForRole.map((p) => (
                <Chip key={p.employeeid} label={p.name} size="small"
                  avatar={<Avatar src={p.profilePicture}>{p.name?.[0]}</Avatar>}
                  onDelete={() => revoke(p.employeeid)}
                  sx={{ height: 28 }}
                />
              ))}
            </Stack>
          </Box>

          {/* Add new */}
          <Autocomplete
            multiple size="small" options={options}
            value={selected} onChange={(_, v) => setSelected(v)}
            getOptionLabel={(o) => o.label}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            renderInput={(p) => <TextField {...p} label={`Add ${role}s`} placeholder="Search employees" />}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onClose(false)}>Close</Button>
        <Button variant="contained" onClick={grant} disabled={saving || !selected.length}>
          {saving ? <CircularProgress size={16} /> : `Grant ${role} access`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
