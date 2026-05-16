import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Autocomplete, Avatar, AvatarGroup, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Grid, IconButton, InputAdornment, LinearProgress, MenuItem, Stack, Tab, Tabs, TextField,
  ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import ViewListOutlinedIcon from "@mui/icons-material/ViewListOutlined";
import ViewKanbanOutlinedIcon from "@mui/icons-material/ViewKanbanOutlined";
import TimelineOutlinedIcon from "@mui/icons-material/TimelineOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { PageHeader, SectionCard, EmptyState, StatCard } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";
import { useAuth } from "../../context/AuthContext";
import {
  BOARD_COLUMNS, STATUS_META, PRIORITY_META, TYPE_META, HEALTH_META, teamColor, statusColor, formatDate, formatDateTime,
} from "./pmUtils";
import TaskDetailDrawer from "./TaskDetailDrawer";
import KanbanBoard from "./KanbanBoard";
import GanttChart from "./GanttChart";
import DependencyGraph from "./DependencyGraph";

const TAB_ICONS = {
  overview: <DashboardOutlinedIcon fontSize="small" />,
  backlog: <ViewListOutlinedIcon fontSize="small" />,
  board: <ViewKanbanOutlinedIcon fontSize="small" />,
  timeline: <TimelineOutlinedIcon fontSize="small" />,
  dependencies: <AccountTreeOutlinedIcon fontSize="small" />,
  team: <GroupsOutlinedIcon fontSize="small" />,
  sprints: <SpeedOutlinedIcon fontSize="small" />,
};

export default function ProjectDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { hasRole } = useAuth();
  const canManage = hasRole("admin", "hr", "manager");

  const [tab, setTab] = useState("overview");
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [dependencies, setDependencies] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState(null);
  const [workload, setWorkload] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTaskId, setActiveTaskId] = useState(null);
  const [newTaskOpen, setNewTaskOpen] = useState(false);

  // Board/backlog filters
  const [filterTeam, setFilterTeam] = useState("");
  const [filterSprint, setFilterSprint] = useState("");
  const [filterAssignee, setFilterAssignee] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [search, setSearch] = useState("");
  const [boardGroupBy, setBoardGroupBy] = useState("status");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pr, ts, de, sp, tm, em, st, wl] = await Promise.all([
        api.get(endpoints.pm.projectById(id)),
        api.get(endpoints.pm.tasks, { params: { project: id } }),
        api.get(endpoints.pm.dependencies, { params: { project: id } }),
        api.get(endpoints.pm.sprints, { params: { project: id } }),
        api.get(endpoints.pm.teams),
        api.get(endpoints.employees.list),
        api.get(endpoints.pm.projectStats(id)),
        api.get(endpoints.pm.workload, { params: { project: id } }),
      ]);
      setProject(pr.data?.project);
      setTasks(ts.data?.tasks || []);
      setDependencies(de.data?.dependencies || []);
      setSprints(sp.data?.sprints || []);
      setTeams(tm.data?.teams || []);
      setEmployees(Array.isArray(em.data) ? em.data : em.data?.data || []);
      setStats(st.data || {});
      setWorkload(wl.data?.workload || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const filteredTasks = useMemo(() => {
    let out = tasks;
    if (filterTeam) out = out.filter((t) => t.team?._id === filterTeam);
    if (filterSprint) {
      if (filterSprint === "__backlog__") out = out.filter((t) => !t.sprint);
      else out = out.filter((t) => t.sprint?._id === filterSprint);
    }
    if (filterAssignee) out = out.filter((t) => (t.assigneeIds || []).includes(filterAssignee));
    if (filterPriority) out = out.filter((t) => t.priority === filterPriority);
    if (search) {
      const q = search.toLowerCase();
      out = out.filter((t) => t.title.toLowerCase().includes(q) || t.key.toLowerCase().includes(q));
    }
    return out;
  }, [tasks, filterTeam, filterSprint, filterAssignee, filterPriority, search]);

  if (loading) return <Box p={3} display="flex" justifyContent="center"><CircularProgress /></Box>;
  if (!project) return <Box p={3}><EmptyState title="Project not found" subtitle="It may have been deleted." action={<Button onClick={() => nav("/projects")}>Back to projects</Button>} /></Box>;

  const healthInfo = HEALTH_META[project.health] || HEALTH_META.on_track;
  const prioInfo = PRIORITY_META[project.priority] || PRIORITY_META.medium;

  return (
    <Box p={3}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => nav("/projects")} sx={{ mb: 1 }}>
        All Projects
      </Button>

      {/* Hero header */}
      <Box
        sx={{
          p: 3, mb: 3, borderRadius: 4,
          background: `linear-gradient(135deg, ${project.color || "#6C50BF"} 0%, ${project.color || "#8568D4"}CC 100%)`,
          color: "#fff", position: "relative", overflow: "hidden",
        }}
      >
        <Box sx={{ position: "absolute", right: -60, top: -60, width: 220, height: 220, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.08)" }} />
        <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ position: "relative" }}>
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" spacing={1} mb={1} flexWrap="wrap" useFlexGap>
              <Chip label={project.code} size="small" sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 700, fontFamily: "monospace" }} />
              <Chip label={project.status} size="small" sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 700, textTransform: "capitalize" }} />
              <Chip label={healthInfo.label} size="small" icon={<FlagOutlinedIcon sx={{ fontSize: "14px !important", color: "#fff !important" }} />} sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 700 }} />
              <Chip label={prioInfo.label} size="small" sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 700 }} />
            </Stack>
            <Typography sx={{ fontSize: 28, fontWeight: 800, mb: 1 }}>{project.name}</Typography>
            {project.objective && <Typography sx={{ fontSize: 14, opacity: 0.95, mb: 2, maxWidth: 720 }}>{project.objective}</Typography>}
            <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap>
              <Box>
                <Typography sx={{ fontSize: 11, opacity: 0.8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Lead</Typography>
                <Typography sx={{ fontSize: 14 }}>{project.lead?.name || "Unassigned"}</Typography>
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11, opacity: 0.8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Timeline</Typography>
                <Typography sx={{ fontSize: 14 }}>{formatDate(project.startDate)} → {formatDate(project.endDate)}</Typography>
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11, opacity: 0.8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Progress</Typography>
                <Typography sx={{ fontSize: 14 }}>{project.doneCount}/{project.taskCount} tasks • {project.progressPercent || 0}%</Typography>
              </Box>
              {project.blockedCount > 0 && (
                <Box>
                  <Typography sx={{ fontSize: 11, opacity: 0.8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Blocked</Typography>
                  <Typography sx={{ fontSize: 14, fontWeight: 700 }}>⚠ {project.blockedCount} tasks</Typography>
                </Box>
              )}
            </Stack>
          </Box>

          <Stack spacing={1} alignItems={{ xs: "flex-start", md: "flex-end" }}>
            <Box sx={{ px: 2, py: 1, borderRadius: 2, bgcolor: "rgba(255,255,255,0.15)" }}>
              <Typography sx={{ fontSize: 11, opacity: 0.85, fontWeight: 700, textTransform: "uppercase" }}>Teams Involved</Typography>
              <Stack direction="row" spacing={0.5} mt={0.5} flexWrap="wrap" useFlexGap>
                {(project.teams || []).map((t) => (
                  <Chip key={t._id} label={t.code} size="small" sx={{ height: 22, fontSize: 10, fontWeight: 700, fontFamily: "monospace", bgcolor: "rgba(255,255,255,0.2)", color: "#fff" }} />
                ))}
              </Stack>
            </Box>
          </Stack>
        </Stack>

        <Box sx={{ mt: 3, position: "relative" }}>
          <LinearProgress
            variant="determinate" value={project.progressPercent || 0}
            sx={{ height: 8, borderRadius: 4, bgcolor: "rgba(255,255,255,0.2)", "& .MuiLinearProgress-bar": { bgcolor: "#fff" } }}
          />
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: "1px solid", borderColor: "divider", mb: 2 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          <Tab value="overview" label="Overview" icon={TAB_ICONS.overview} iconPosition="start" sx={{ minHeight: 48 }} />
          <Tab value="backlog" label={`Backlog (${tasks.length})`} icon={TAB_ICONS.backlog} iconPosition="start" sx={{ minHeight: 48 }} />
          <Tab value="board" label="Board" icon={TAB_ICONS.board} iconPosition="start" sx={{ minHeight: 48 }} />
          <Tab value="timeline" label="Timeline" icon={TAB_ICONS.timeline} iconPosition="start" sx={{ minHeight: 48 }} />
          <Tab value="dependencies" label={`Dependencies (${dependencies.length})`} icon={TAB_ICONS.dependencies} iconPosition="start" sx={{ minHeight: 48 }} />
          <Tab value="team" label="Team Workload" icon={TAB_ICONS.team} iconPosition="start" sx={{ minHeight: 48 }} />
          <Tab value="sprints" label={`Sprints (${sprints.length})`} icon={TAB_ICONS.sprints} iconPosition="start" sx={{ minHeight: 48 }} />
        </Tabs>
      </Box>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <OverviewTab project={project} tasks={tasks} stats={stats} sprints={sprints} workload={workload} onTaskClick={setActiveTaskId} />
      )}

      {/* BACKLOG */}
      {tab === "backlog" && (
        <>
          <FilterBar
            teams={teams} sprints={sprints} employees={employees}
            filterTeam={filterTeam} setFilterTeam={setFilterTeam}
            filterSprint={filterSprint} setFilterSprint={setFilterSprint}
            filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee}
            filterPriority={filterPriority} setFilterPriority={setFilterPriority}
            search={search} setSearch={setSearch}
            onNew={() => setNewTaskOpen(true)}
          />
          <SectionCard>
            <BacklogTable tasks={filteredTasks} onTaskClick={setActiveTaskId} />
          </SectionCard>
        </>
      )}

      {/* BOARD */}
      {tab === "board" && (
        <>
          <FilterBar
            teams={teams} sprints={sprints} employees={employees}
            filterTeam={filterTeam} setFilterTeam={setFilterTeam}
            filterSprint={filterSprint} setFilterSprint={setFilterSprint}
            filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee}
            filterPriority={filterPriority} setFilterPriority={setFilterPriority}
            search={search} setSearch={setSearch}
            extraRight={
              <ToggleButtonGroup value={boardGroupBy} exclusive onChange={(_, v) => v && setBoardGroupBy(v)} size="small">
                <ToggleButton value="status">By Status</ToggleButton>
                <ToggleButton value="team">By Team</ToggleButton>
              </ToggleButtonGroup>
            }
            onNew={() => setNewTaskOpen(true)}
          />
          <KanbanBoard tasks={filteredTasks} groupBy={boardGroupBy} onTaskClick={setActiveTaskId} onChange={load} />
        </>
      )}

      {/* TIMELINE */}
      {tab === "timeline" && (
        <SectionCard title="Project Timeline" subtitle="Drag tasks by their dates — dependencies shown as arrows. Weekends shaded." actions={[
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setNewTaskOpen(true)}>Add Task</Button>,
        ]}>
          <GanttChart tasks={tasks} onTaskClick={setActiveTaskId} rangeStart={project.startDate} rangeEnd={project.endDate} />
        </SectionCard>
      )}

      {/* DEPENDENCIES */}
      {tab === "dependencies" && (
        <SectionCard title="Dependency Graph" subtitle="Cross-team blockers visible at a glance. Tasks grouped by team.">
          <DependencyGraph tasks={tasks} dependencies={dependencies} onTaskClick={setActiveTaskId} />
        </SectionCard>
      )}

      {/* TEAM WORKLOAD */}
      {tab === "team" && (
        <TeamWorkloadTab workload={workload} stats={stats} />
      )}

      {/* SPRINTS */}
      {tab === "sprints" && (
        <SprintsTab sprints={sprints} tasks={tasks} project={project} canManage={canManage} onChange={load} onTaskClick={setActiveTaskId} />
      )}

      <TaskDetailDrawer
        taskId={activeTaskId} onClose={() => setActiveTaskId(null)}
        onChange={load}
        projectTasks={tasks}
        teams={teams} employees={employees} sprints={sprints}
      />

      {newTaskOpen && (
        <NewTaskDialog
          project={project} teams={teams} sprints={sprints} employees={employees}
          onClose={(reload) => { setNewTaskOpen(false); if (reload) load(); }}
        />
      )}
    </Box>
  );
}

/* ============== Overview ============== */
function OverviewTab({ project, tasks, stats, sprints, workload, onTaskClick }) {
  const activeSprint = sprints.find((s) => s.status === "active");
  const overdueTasks = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done" && t.status !== "cancelled");
  const blockedTasks = tasks.filter((t) => t.status === "blocked");
  const upcomingMilestones = (project.milestones || []).filter((m) => m.status !== "completed").sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 3);

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <SectionCard title="Status Summary" accent="#6C50BF" sx={{ mb: 3 }}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {(stats?.byStatus || []).map((s) => (
              <Box key={s._id} sx={{ minWidth: 120, p: 2, borderRadius: 2, bgcolor: STATUS_META[s._id]?.bg, border: "1px solid", borderColor: "divider" }}>
                <Typography sx={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, color: STATUS_META[s._id]?.color }}>
                  {STATUS_META[s._id]?.label || s._id}
                </Typography>
                <Typography sx={{ fontSize: 28, fontWeight: 800, color: STATUS_META[s._id]?.color, lineHeight: 1 }}>{s.count}</Typography>
                <Typography sx={{ fontSize: 11, color: "text.secondary" }}>{s.points || 0} points</Typography>
              </Box>
            ))}
          </Stack>
        </SectionCard>

        <SectionCard title="Team Distribution" subtitle="Work across teams" accent="#39C645" sx={{ mb: 3 }}>
          <Stack spacing={1.5}>
            {(stats?.byTeam || []).map((tb) => {
              const pct = tb.count > 0 ? Math.round((tb.done / tb.count) * 100) : 0;
              return (
                <Box key={tb._id}>
                  <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                    <Chip
                      label={tb.team?.code || "?"} size="small"
                      sx={{ height: 22, fontSize: 11, fontWeight: 700, fontFamily: "monospace", bgcolor: `${tb.team?.color || "#9CA3AF"}20`, color: tb.team?.color || "#9CA3AF" }}
                    />
                    <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{tb.team?.name}</Typography>
                    <Box sx={{ flex: 1 }} />
                    <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                      {tb.done}/{tb.count} done
                      {tb.blocked > 0 && <Chip label={`${tb.blocked} blocked`} size="small" sx={{ ml: 1, height: 18, fontSize: 10, bgcolor: "#FEE2E2", color: "#EF4444", fontWeight: 700 }} />}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate" value={pct}
                    sx={{ height: 6, borderRadius: 3, "& .MuiLinearProgress-bar": { bgcolor: tb.team?.color || "#6C50BF" } }}
                  />
                </Box>
              );
            })}
          </Stack>
        </SectionCard>

        {blockedTasks.length > 0 && (
          <SectionCard title="Blocked Tasks" subtitle="Need unblocking to move forward" accent="#EF4444">
            <Stack spacing={1}>
              {blockedTasks.slice(0, 6).map((t) => (
                <Box key={t._id} onClick={() => onTaskClick(t._id)} sx={{ p: 1.5, borderRadius: 2, border: "1px solid #FEE2E2", bgcolor: "#FEF2F2", cursor: "pointer", "&:hover": { borderColor: "#EF4444" } }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <BlockOutlinedIcon sx={{ color: "#EF4444" }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 600 }}>[{t.key}] {t.title}</Typography>
                      {t.blockedReason && <Typography sx={{ fontSize: 11, color: "text.secondary", fontStyle: "italic" }}>{t.blockedReason}</Typography>}
                    </Box>
                    {t.team && <Chip label={t.team.code} size="small" sx={{ height: 20, fontSize: 10, fontFamily: "monospace" }} />}
                  </Stack>
                </Box>
              ))}
            </Stack>
          </SectionCard>
        )}
      </Grid>

      <Grid item xs={12} md={4}>
        {activeSprint && (
          <SectionCard title="Active Sprint" subtitle={activeSprint.name} accent="#6C50BF" sx={{ mb: 3 }}>
            <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 1 }}>
              {formatDate(activeSprint.startDate)} → {formatDate(activeSprint.endDate)}
            </Typography>
            {activeSprint.goal && <Typography sx={{ fontSize: 13, mb: 2, fontStyle: "italic" }}>"{activeSprint.goal}"</Typography>}
            <Stack spacing={1}>
              <Box>
                <Stack direction="row" justifyContent="space-between" mb={0.5}>
                  <Typography sx={{ fontSize: 12, fontWeight: 600 }}>Progress</Typography>
                  <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{activeSprint.doneCount}/{activeSprint.taskCount}</Typography>
                </Stack>
                <LinearProgress variant="determinate" value={activeSprint.taskCount > 0 ? (activeSprint.doneCount / activeSprint.taskCount) * 100 : 0} sx={{ height: 6, borderRadius: 3 }} />
              </Box>
            </Stack>
          </SectionCard>
        )}

        {upcomingMilestones.length > 0 && (
          <SectionCard title="Upcoming Milestones" accent="#F9BC06" sx={{ mb: 3 }}>
            <Stack spacing={1.5}>
              {upcomingMilestones.map((m) => {
                const daysLeft = m.dueDate ? Math.ceil((new Date(m.dueDate) - new Date()) / 86400000) : null;
                return (
                  <Box key={m._id}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <FlagOutlinedIcon sx={{ color: m.status === "at_risk" || m.status === "missed" ? "error.main" : "primary.main", fontSize: 18 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{m.title}</Typography>
                        <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                          {formatDate(m.dueDate)}
                          {daysLeft !== null && <span> • {daysLeft === 0 ? "today" : daysLeft > 0 ? `in ${daysLeft} days` : `${Math.abs(daysLeft)} days ago`}</span>}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                );
              })}
            </Stack>
          </SectionCard>
        )}

        {overdueTasks.length > 0 && (
          <SectionCard title={`Overdue (${overdueTasks.length})`} subtitle="Past due date" accent="#EF4444">
            <Stack spacing={1}>
              {overdueTasks.slice(0, 5).map((t) => (
                <Box key={t._id} onClick={() => onTaskClick(t._id)} sx={{ p: 1, borderRadius: 1.5, bgcolor: "background.default", cursor: "pointer", "&:hover": { bgcolor: "#FEE2E2" } }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#EF4444" }}>[{t.key}] {t.title}</Typography>
                  <Typography sx={{ fontSize: 10, color: "text.secondary" }}>Due {formatDate(t.dueDate)}</Typography>
                </Box>
              ))}
            </Stack>
          </SectionCard>
        )}
      </Grid>
    </Grid>
  );
}

/* ============== Filter bar ============== */
function FilterBar({ teams, sprints, employees, filterTeam, setFilterTeam, filterSprint, setFilterSprint, filterAssignee, setFilterAssignee, filterPriority, setFilterPriority, search, setSearch, onNew, extraRight }) {
  return (
    <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} mb={2} alignItems={{ md: "center" }}>
      <TextField size="small" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }} sx={{ flex: 1, minWidth: 180 }}
      />
      <TextField select size="small" value={filterTeam} onChange={(e) => setFilterTeam(e.target.value)} sx={{ minWidth: 140 }} label="Team">
        <MenuItem value="">All teams</MenuItem>
        {teams.map((t) => <MenuItem key={t._id} value={t._id}>{t.code} — {t.name}</MenuItem>)}
      </TextField>
      <TextField select size="small" value={filterSprint} onChange={(e) => setFilterSprint(e.target.value)} sx={{ minWidth: 140 }} label="Sprint">
        <MenuItem value="">All sprints</MenuItem>
        <MenuItem value="__backlog__">Unassigned</MenuItem>
        {sprints.map((s) => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
      </TextField>
      <TextField select size="small" value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)} sx={{ minWidth: 140 }} label="Assignee">
        <MenuItem value="">Anyone</MenuItem>
        {employees.slice(0, 40).map((e) => <MenuItem key={e.employeeid} value={e.employeeid}>{e.name}</MenuItem>)}
      </TextField>
      <TextField select size="small" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} sx={{ minWidth: 120 }} label="Priority">
        <MenuItem value="">Any</MenuItem>
        {Object.entries(PRIORITY_META).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
      </TextField>
      {extraRight}
      {onNew && <Button variant="contained" startIcon={<AddIcon />} onClick={onNew} size="small">Add Task</Button>}
    </Stack>
  );
}

/* ============== Backlog table ============== */
function BacklogTable({ tasks, onTaskClick }) {
  if (tasks.length === 0) return <EmptyState title="No tasks match your filters" />;
  return (
    <Box sx={{ overflowX: "auto" }}>
      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
        <Box component="thead">
          <Box component="tr" sx={{ "& > th": { fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "text.secondary", textAlign: "left", py: 1.25, px: 1, borderBottom: "1px solid", borderColor: "divider" } }}>
            <th>Key</th>
            <th>Title</th>
            <th>Type</th>
            <th>Team</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Assignees</th>
            <th>Pts</th>
            <th>Due</th>
          </Box>
        </Box>
        <Box component="tbody">
          {tasks.map((t) => (
            <Box
              component="tr" key={t._id}
              onClick={() => onTaskClick(t._id)}
              sx={{ cursor: "pointer", "&:hover": { bgcolor: "action.hover" }, "& > td": { fontSize: 13, py: 1.25, px: 1, borderBottom: "1px solid", borderColor: "divider" } }}
            >
              <td><Typography sx={{ fontSize: 11, fontFamily: "monospace", color: "text.secondary", fontWeight: 700 }}>{t.key}</Typography></td>
              <td>
                <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{t.title}</Typography>
                {t.blockedReason && <Typography sx={{ fontSize: 10, color: "#EF4444", fontStyle: "italic" }}>⚠ {t.blockedReason}</Typography>}
              </td>
              <td><Chip label={TYPE_META[t.type]?.label} size="small" sx={{ height: 18, fontSize: 10, bgcolor: `${TYPE_META[t.type]?.color}15`, color: TYPE_META[t.type]?.color, fontWeight: 700 }} /></td>
              <td>{t.team ? <Chip label={t.team.code} size="small" sx={{ height: 20, fontSize: 10, fontFamily: "monospace", fontWeight: 700, bgcolor: `${t.team.color || teamColor(t.team.type)}15`, color: t.team.color || teamColor(t.team.type) }} /> : "—"}</td>
              <td><Chip label={STATUS_META[t.status]?.label} size="small" sx={{ height: 20, fontSize: 10, bgcolor: STATUS_META[t.status]?.bg, color: STATUS_META[t.status]?.color, fontWeight: 700 }} /></td>
              <td><Chip label={PRIORITY_META[t.priority]?.label} size="small" sx={{ height: 18, fontSize: 10, bgcolor: `${PRIORITY_META[t.priority]?.color}15`, color: PRIORITY_META[t.priority]?.color, fontWeight: 700 }} /></td>
              <td>
                {t.assignees?.length > 0 ? (
                  <AvatarGroup max={3} sx={{ "& .MuiAvatar-root": { width: 22, height: 22, fontSize: 10 } }}>
                    {t.assignees.map((a) => <Avatar key={a.employeeid} src={a.profilePicture} sx={{ bgcolor: "primary.main" }}>{(a.name || "U").slice(0, 1).toUpperCase()}</Avatar>)}
                  </AvatarGroup>
                ) : "—"}
              </td>
              <td>{t.storyPoints || 0}</td>
              <td>
                <Typography sx={{ fontSize: 12, color: t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done" ? "error.main" : "text.secondary", fontWeight: 500 }}>
                  {formatDate(t.dueDate)}
                </Typography>
              </td>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

/* ============== Team workload ============== */
function TeamWorkloadTab({ workload, stats }) {
  if (!workload.length) return <EmptyState title="No active assignments" subtitle="Tasks need to be assigned to see workload." />;
  const maxHours = Math.max(...workload.map((w) => w.hours), 1);
  return (
    <SectionCard title="Member Workload" subtitle="Current open work across assignees" accent="#6C50BF">
      <Stack spacing={1.5}>
        {workload.map((w) => (
          <Box key={w.employeeid} sx={{ p: 2, borderRadius: 2, border: "1px solid", borderColor: "divider" }}>
            <Stack direction="row" alignItems="center" spacing={1.5} mb={1.5}>
              <Avatar src={w.employee?.profilePicture} sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>
                {(w.employee?.name || w.employeeid || "U").slice(0, 1).toUpperCase()}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{w.employee?.name || w.employeeid}</Typography>
                <Typography sx={{ fontSize: 11, color: "text.secondary" }}>{w.employee?.role || "—"}</Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip label={`${w.tasks} tasks`} size="small" />
                <Chip label={`${Math.round(w.hours)}h`} size="small" sx={{ fontWeight: 700, bgcolor: "#F4EDFA", color: "#6C50BF" }} />
                <Chip label={`${Math.round(w.points)} pts`} size="small" sx={{ fontWeight: 700, bgcolor: "#EDFAF2", color: "#39C645" }} />
              </Stack>
            </Stack>
            <LinearProgress
              variant="determinate" value={(w.hours / maxHours) * 100}
              sx={{ height: 6, borderRadius: 3, "& .MuiLinearProgress-bar": { bgcolor: w.hours > 40 ? "#EF4444" : w.hours > 20 ? "#F9BC06" : "#39C645" } }}
            />
            <Stack direction="row" spacing={0.75} mt={1.5} flexWrap="wrap" useFlexGap>
              {Object.entries(w.byStatus).map(([s, c]) => (
                <Chip key={s} label={`${STATUS_META[s]?.label}: ${c}`} size="small" sx={{ height: 18, fontSize: 10, bgcolor: STATUS_META[s]?.bg, color: STATUS_META[s]?.color, fontWeight: 600 }} />
              ))}
            </Stack>
          </Box>
        ))}
      </Stack>
    </SectionCard>
  );
}

/* ============== Sprints ============== */
function SprintsTab({ sprints, tasks, project, canManage, onChange, onTaskClick }) {
  const [openNew, setOpenNew] = useState(false);

  return (
    <Box>
      {canManage && (
        <Stack direction="row" justifyContent="flex-end" mb={2}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenNew(true)}>New Sprint</Button>
        </Stack>
      )}
      {sprints.length === 0 ? (
        <EmptyState title="No sprints" subtitle="Create your first sprint to group work into time-boxed iterations." />
      ) : (
        <Grid container spacing={2}>
          {sprints.map((s) => {
            const sprintTasks = tasks.filter((t) => t.sprint?._id === s._id);
            const done = sprintTasks.filter((t) => t.status === "done").length;
            const pct = sprintTasks.length > 0 ? Math.round((done / sprintTasks.length) * 100) : 0;
            const statusColor = s.status === "active" ? "#39C645" : s.status === "completed" ? "#6C50BF" : "#64748B";
            return (
              <Grid item xs={12} md={6} key={s._id}>
                <Box sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider", bgcolor: "background.paper" }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                        <Chip label={s.status} size="small" sx={{ height: 20, fontSize: 10, bgcolor: `${statusColor}20`, color: statusColor, fontWeight: 700, textTransform: "uppercase" }} />
                        <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                          {formatDate(s.startDate)} → {formatDate(s.endDate)}
                        </Typography>
                      </Stack>
                      <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{s.name}</Typography>
                      {s.goal && <Typography sx={{ fontSize: 12, color: "text.secondary", fontStyle: "italic" }}>"{s.goal}"</Typography>}
                    </Box>
                  </Stack>
                  <Box mb={1.5}>
                    <Stack direction="row" justifyContent="space-between" mb={0.5}>
                      <Typography sx={{ fontSize: 11, color: "text.secondary" }}>Progress</Typography>
                      <Typography sx={{ fontSize: 11, fontWeight: 700 }}>{done}/{sprintTasks.length} done • {pct}%</Typography>
                    </Stack>
                    <LinearProgress variant="determinate" value={pct} sx={{ height: 6, borderRadius: 3, "& .MuiLinearProgress-bar": { bgcolor: statusColor } }} />
                  </Box>
                  <Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, mb: 0.5 }}>Tasks ({sprintTasks.length})</Typography>
                  <Stack spacing={0.5} sx={{ maxHeight: 200, overflowY: "auto" }}>
                    {sprintTasks.slice(0, 8).map((t) => (
                      <Box key={t._id} onClick={() => onTaskClick(t._id)} sx={{ fontSize: 12, py: 0.5, px: 1, borderRadius: 1, cursor: "pointer", "&:hover": { bgcolor: "action.hover" } }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography sx={{ fontSize: 11, fontFamily: "monospace", color: "text.secondary" }}>{t.key}</Typography>
                          <Typography sx={{ fontSize: 12, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</Typography>
                          <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: STATUS_META[t.status]?.color }} />
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      )}
      {openNew && <NewSprintDialog project={project} onClose={(ok) => { setOpenNew(false); if (ok) onChange(); }} />}
    </Box>
  );
}

/* ============== New Task dialog ============== */
function NewTaskDialog({ project, teams, sprints, employees, onClose }) {
  const [form, setForm] = useState({
    title: "", type: "task", priority: "medium", status: "todo",
    team: "", sprint: "", assigneeIds: [], estimateHours: 0, storyPoints: 0, dueDate: "", description: "",
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!form.title.trim()) return toast.error("Title required");
    setSaving(true);
    try {
      await api.post(endpoints.pm.tasks, { ...form, project: project._id, team: form.team || undefined, sprint: form.sprint || undefined });
      toast.success("Task created");
      onClose(true);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setSaving(false); }
  };

  const empOpts = employees.map((e) => ({ id: e.employeeid, label: `${e.name} (${e.employeeid})` }));

  return (
    <Dialog open onClose={() => onClose()} maxWidth="sm" fullWidth>
      <DialogTitle>New Task</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField fullWidth label="Title *" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <TextField fullWidth multiline minRows={2} label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <Stack direction="row" spacing={1.5}>
            <TextField select fullWidth label="Type" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
              {Object.entries(TYPE_META).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
            </TextField>
            <TextField select fullWidth label="Priority" value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}>
              {Object.entries(PRIORITY_META).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
            </TextField>
          </Stack>
          <Stack direction="row" spacing={1.5}>
            <TextField select fullWidth label="Team" value={form.team} onChange={(e) => setForm((f) => ({ ...f, team: e.target.value }))}>
              <MenuItem value="">Unassigned</MenuItem>
              {teams.map((t) => <MenuItem key={t._id} value={t._id}>{t.code} — {t.name}</MenuItem>)}
            </TextField>
            <TextField select fullWidth label="Sprint" value={form.sprint} onChange={(e) => setForm((f) => ({ ...f, sprint: e.target.value }))}>
              <MenuItem value="">Backlog</MenuItem>
              {sprints.map((s) => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
            </TextField>
          </Stack>
          <Autocomplete
            multiple options={empOpts}
            onChange={(_, v) => setForm((f) => ({ ...f, assigneeIds: v.map((x) => x.id) }))}
            getOptionLabel={(o) => o.label}
            renderInput={(p) => <TextField {...p} label="Assignees" size="small" />}
          />
          <Stack direction="row" spacing={1.5}>
            <TextField fullWidth type="number" label="Estimate (hrs)" value={form.estimateHours} onChange={(e) => setForm((f) => ({ ...f, estimateHours: Number(e.target.value) || 0 }))} />
            <TextField fullWidth type="number" label="Story Points" value={form.storyPoints} onChange={(e) => setForm((f) => ({ ...f, storyPoints: Number(e.target.value) || 0 }))} />
            <TextField fullWidth type="date" label="Due Date" InputLabelProps={{ shrink: true }} value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onClose()}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={saving || !form.title.trim()}>
          {saving ? <CircularProgress size={16} /> : "Create"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ============== New Sprint dialog ============== */
function NewSprintDialog({ project, onClose }) {
  const [form, setForm] = useState({
    name: `Sprint ${new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric" })}`,
    goal: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    status: "planned",
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await api.post(endpoints.pm.sprints, { ...form, project: project._id });
      toast.success("Sprint created");
      onClose(true);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setSaving(false); }
  };

  return (
    <Dialog open onClose={() => onClose()} maxWidth="sm" fullWidth>
      <DialogTitle>New Sprint</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField fullWidth label="Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <TextField fullWidth label="Goal" value={form.goal} onChange={(e) => setForm((f) => ({ ...f, goal: e.target.value }))} />
          <Stack direction="row" spacing={1.5}>
            <TextField fullWidth type="date" label="Start" InputLabelProps={{ shrink: true }} value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
            <TextField fullWidth type="date" label="End" InputLabelProps={{ shrink: true }} value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} inputProps={{ min: form.startDate }} />
          </Stack>
          <TextField select fullWidth label="Status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
            <MenuItem value="planned">Planned</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onClose()}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={saving}>{saving ? <CircularProgress size={16} /> : "Create Sprint"}</Button>
      </DialogActions>
    </Dialog>
  );
}
