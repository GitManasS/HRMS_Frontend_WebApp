import React, { useEffect, useMemo, useState } from "react";
import {
  Avatar, AvatarGroup, Box, Button, Chip, CircularProgress, Grid, InputAdornment, LinearProgress,
  MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import WorkspacesOutlinedIcon from "@mui/icons-material/WorkspacesOutlined";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { PageHeader, SectionCard, StatCard, EmptyState } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";
import { useAuth } from "../../context/AuthContext";
import { HEALTH_META, PRIORITY_META, teamColor, formatDateTime } from "./pmUtils";

const STATUS_FILTERS = ["all", "planning", "active", "on_hold", "completed", "cancelled"];

export default function ProjectsList() {
  const nav = useNavigate();
  const { hasRole } = useAuth();
  const canManage = hasRole("admin", "hr", "manager");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (status !== "all") params.status = status;
      if (search) params.search = search;
      const res = await api.get(endpoints.pm.projects, { params });
      setProjects(res.data?.projects || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [status]);

  const stats = useMemo(() => {
    const active = projects.filter((p) => p.status === "active").length;
    const tasks = projects.reduce((s, p) => s + (p.taskCount || 0), 0);
    const blocked = projects.reduce((s, p) => s + (p.blockedCount || 0), 0);
    const atRisk = projects.filter((p) => p.health === "at_risk" || p.health === "off_track").length;
    return { active, total: projects.length, tasks, blocked, atRisk };
  }, [projects]);

  return (
    <Box p={3}>
      <PageHeader
        title="Projects"
        subtitle="Portfolio of cross-team initiatives"
        icon={<WorkspacesOutlinedIcon />}
        actions={canManage ? [
          <Button key="teams" variant="outlined" startIcon={<GroupsOutlinedIcon />} onClick={() => nav("/projects/teams")}>
            Teams
          </Button>,
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => nav("/projects/new")}>
            New Project
          </Button>,
        ] : undefined}
      />

      <Grid container spacing={2} mb={3}>
        <Grid item xs={6} md={3}><StatCard label="Active Projects" value={stats.active} hint={`of ${stats.total} total`} icon={<WorkspacesOutlinedIcon />} accent="#6C50BF" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Open Tasks" value={stats.tasks} icon={<AssignmentTurnedInOutlinedIcon />} accent="#39C645" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Blocked" value={stats.blocked} hint="Need attention" icon={<BlockOutlinedIcon />} accent="#FF6B6B" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="At Risk" value={stats.atRisk} hint="Watch closely" icon={<FlagOutlinedIcon />} accent="#F9BC06" /></Grid>
      </Grid>

      <SectionCard>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mb={2}>
          <TextField
            size="small" select value={status}
            onChange={(e) => setStatus(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            {STATUS_FILTERS.map((s) => <MenuItem key={s} value={s} sx={{ textTransform: "capitalize" }}>{s.replace("_", " ")}</MenuItem>)}
          </TextField>
          <TextField
            size="small" placeholder="Search projects…"
            value={search} onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
            sx={{ flex: 1 }}
          />
          <Button onClick={load}>Refresh</Button>
        </Stack>

        {loading ? (
          <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={<WorkspacesOutlinedIcon />}
            title="No projects yet"
            subtitle="Create your first project to start tracking cross-team work."
            action={canManage ? <Button variant="contained" startIcon={<AddIcon />} onClick={() => nav("/projects/new")}>New Project</Button> : null}
          />
        ) : (
          <Grid container spacing={2}>
            {projects.map((p) => {
              const healthInfo = HEALTH_META[p.health] || HEALTH_META.on_track;
              const prioInfo = PRIORITY_META[p.priority] || PRIORITY_META.medium;
              return (
                <Grid item xs={12} md={6} lg={4} key={p._id}>
                  <Box
                    onClick={() => nav(`/projects/${p._id}`)}
                    sx={{
                      cursor: "pointer", borderRadius: 3, overflow: "hidden",
                      border: "1px solid", borderColor: "divider",
                      bgcolor: "background.paper",
                      transition: "all 0.2s",
                      "&:hover": { transform: "translateY(-2px)", boxShadow: "0 4px 18px rgba(0,0,0,0.08)", borderColor: p.color || "primary.main" },
                    }}
                  >
                    <Box sx={{ height: 6, bgcolor: p.color || "#6C50BF" }} />
                    <Box sx={{ p: 2.5 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1} mb={1.5}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" spacing={0.75} mb={0.5}>
                            <Chip label={p.code} size="small" sx={{ height: 20, fontSize: 10, fontFamily: "monospace", bgcolor: "action.hover" }} />
                            <Chip label={healthInfo.label} size="small" sx={{ height: 20, fontSize: 10, bgcolor: healthInfo.bg, color: healthInfo.color, fontWeight: 700 }} />
                          </Stack>
                          <Typography sx={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>{p.name}</Typography>
                        </Box>
                        <Chip
                          label={prioInfo.label} size="small"
                          sx={{ bgcolor: `${prioInfo.color}20`, color: prioInfo.color, fontWeight: 700 }}
                        />
                      </Stack>

                      {p.objective && (
                        <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 2, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {p.objective}
                        </Typography>
                      )}

                      <Box mb={1.5}>
                        <Stack direction="row" justifyContent="space-between" mb={0.5}>
                          <Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 600 }}>Progress</Typography>
                          <Typography sx={{ fontSize: 11, fontWeight: 700, color: p.color || "primary.main" }}>
                            {p.doneCount}/{p.taskCount} tasks • {p.progressPercent || 0}%
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate" value={p.progressPercent || 0}
                          sx={{ height: 6, borderRadius: 3, "& .MuiLinearProgress-bar": { bgcolor: p.color || "#6C50BF" } }}
                        />
                      </Box>

                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={1.5}>
                        {(p.teams || []).slice(0, 6).map((t) => (
                          <Chip
                            key={t._id}
                            label={t.code}
                            size="small"
                            sx={{
                              height: 20, fontSize: 10, fontWeight: 700, fontFamily: "monospace",
                              bgcolor: `${t.color || teamColor(t.type)}15`,
                              color: t.color || teamColor(t.type),
                            }}
                          />
                        ))}
                      </Stack>

                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          {p.lead && (
                            <Avatar src={p.lead.profilePicture} sx={{ width: 22, height: 22, fontSize: 10 }}>
                              {(p.lead.name || "U").slice(0, 1).toUpperCase()}
                            </Avatar>
                          )}
                          <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                            {p.lead?.name?.split(" ")[0] || "Unassigned"}
                          </Typography>
                        </Stack>
                        {p.blockedCount > 0 && (
                          <Chip
                            label={`${p.blockedCount} blocked`}
                            size="small" icon={<BlockOutlinedIcon sx={{ fontSize: "12px !important" }} />}
                            sx={{ height: 20, fontSize: 10, bgcolor: "#FEE2E2", color: "#EF4444", fontWeight: 700, "& .MuiChip-icon": { color: "#EF4444" } }}
                          />
                        )}
                        <Typography sx={{ fontSize: 10, color: "text.secondary" }}>
                          {formatDateTime(p.endDate)}
                        </Typography>
                      </Stack>
                    </Box>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        )}
      </SectionCard>
    </Box>
  );
}
