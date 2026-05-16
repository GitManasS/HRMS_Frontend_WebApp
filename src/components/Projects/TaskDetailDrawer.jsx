import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete, Avatar, AvatarGroup, Box, Button, Chip, CircularProgress, Divider, Drawer, IconButton,
  Link as MuiLink, MenuItem, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import AddIcon from "@mui/icons-material/Add";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import {
  STATUS_META, PRIORITY_META, TYPE_META, BOARD_COLUMNS, formatDate, formatDateTime, teamColor,
} from "./pmUtils";

const DEP_TYPES = [
  { v: "blocks", l: "Blocks" },
  { v: "depends_on", l: "Depends on" },
  { v: "related_to", l: "Related to" },
];

export default function TaskDetailDrawer({ taskId, onClose, onChange, projectTasks = [], teams = [], employees = [], sprints = [] }) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [comment, setComment] = useState("");
  const [depType, setDepType] = useState("blocks");
  const [depTargetId, setDepTargetId] = useState("");

  const load = async () => {
    if (!taskId) return;
    setLoading(true);
    try {
      const res = await api.get(endpoints.pm.taskById(taskId));
      setTask(res.data?.task);
    } catch (err) {
      toast.error(extractErrorMessage(err));
      onClose?.();
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [taskId]);

  const empOpts = useMemo(
    () => employees.map((e) => ({ id: e.employeeid, label: `${e.name} (${e.employeeid})` })),
    [employees]
  );
  const currentAssignees = useMemo(
    () => (task?.assigneeIds || []).map((id) => empOpts.find((o) => o.id === id)).filter(Boolean),
    [task, empOpts]
  );

  const patch = async (changes, showToast = true) => {
    if (!task) return;
    setSaving(true);
    try {
      const res = await api.put(endpoints.pm.taskById(task._id), changes);
      setTask((t) => ({ ...t, ...res.data?.task }));
      if (showToast) toast.success("Updated");
      onChange?.();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setSaving(false); }
  };

  const addComment = async () => {
    if (!comment.trim()) return;
    try {
      const res = await api.post(endpoints.pm.addComment(task._id), { text: comment });
      setTask((t) => ({ ...t, comments: res.data?.task?.comments || t.comments }));
      setComment("");
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const addDependency = async () => {
    if (!depTargetId) return;
    try {
      await api.post(endpoints.pm.dependencies, {
        fromTask: task._id, toTask: depTargetId, type: depType,
      });
      toast.success("Dependency added");
      setDepTargetId("");
      load();
      onChange?.();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const removeDependency = async (id) => {
    try {
      await api.delete(endpoints.pm.dependencyById(id));
      toast.success("Removed");
      load();
      onChange?.();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const deleteTask = async () => {
    if (!window.confirm("Delete this task permanently?")) return;
    try {
      await api.delete(endpoints.pm.taskById(task._id));
      toast.success("Task deleted");
      onChange?.();
      onClose?.();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  if (!taskId) return null;

  const statusInfo = STATUS_META[task?.status] || STATUS_META.backlog;

  return (
    <Drawer anchor="right" open={!!taskId} onClose={onClose} PaperProps={{ sx: { width: { xs: "100%", sm: 520 } } }}>
      {loading || !task ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <Box sx={{ p: 2.5, borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "flex-start", gap: 1.5 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={1} alignItems="center" mb={0.5} flexWrap="wrap" useFlexGap>
                <Chip label={task.key} size="small" sx={{ height: 22, fontSize: 11, fontFamily: "monospace", bgcolor: "action.hover" }} />
                <Chip label={TYPE_META[task.type]?.label} size="small" sx={{ height: 22, fontSize: 11, bgcolor: `${TYPE_META[task.type]?.color}15`, color: TYPE_META[task.type]?.color, fontWeight: 700 }} />
                {task.team && <Chip label={task.team.code} size="small" sx={{ height: 22, fontSize: 11, bgcolor: `${task.team.color || teamColor(task.team.type)}15`, color: task.team.color || teamColor(task.team.type), fontWeight: 700, fontFamily: "monospace" }} />}
              </Stack>
              <Typography sx={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3 }}>{task.title}</Typography>
              <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.25 }}>
                {task.project?.name}
              </Typography>
            </Box>
            <IconButton onClick={onClose}><CloseIcon /></IconButton>
          </Box>

          <Box sx={{ p: 2.5, overflowY: "auto", flex: 1 }}>
            <Stack spacing={2.5}>
              <Stack direction="row" spacing={1.5}>
                <TextField
                  select fullWidth size="small" label="Status"
                  value={task.status}
                  onChange={(e) => patch({ status: e.target.value })}
                  disabled={saving}
                >
                  {BOARD_COLUMNS.concat(["cancelled"]).map((s) => (
                    <MenuItem key={s} value={s}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: STATUS_META[s].color }} />
                        {STATUS_META[s].label}
                      </Box>
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select fullWidth size="small" label="Priority"
                  value={task.priority}
                  onChange={(e) => patch({ priority: e.target.value })}
                  disabled={saving}
                >
                  {Object.entries(PRIORITY_META).map(([k, v]) => (
                    <MenuItem key={k} value={k}>
                      <Box sx={{ color: v.color, fontWeight: 700, mr: 1 }}>{v.icon}</Box>
                      {v.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <Stack direction="row" spacing={1.5}>
                <TextField
                  select fullWidth size="small" label="Team"
                  value={task.team?._id || ""}
                  onChange={(e) => patch({ team: e.target.value })}
                >
                  <MenuItem value="">Unassigned</MenuItem>
                  {teams.map((t) => <MenuItem key={t._id} value={t._id}>{t.code} — {t.name}</MenuItem>)}
                </TextField>
                <TextField
                  select fullWidth size="small" label="Sprint"
                  value={task.sprint?._id || ""}
                  onChange={(e) => patch({ sprint: e.target.value || null })}
                >
                  <MenuItem value="">Backlog (no sprint)</MenuItem>
                  {sprints.map((s) => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
                </TextField>
              </Stack>

              <Autocomplete
                multiple size="small" options={empOpts} value={currentAssignees}
                onChange={(_, v) => patch({ assigneeIds: v.map((x) => x.id) })}
                getOptionLabel={(o) => o.label}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                renderTags={(value, getTagProps) =>
                  value.map((opt, idx) => {
                    const { key, ...p } = getTagProps({ index: idx });
                    return <Chip key={opt.id} label={opt.label} size="small" {...p} />;
                  })
                }
                renderInput={(p) => <TextField {...p} label="Assignees" placeholder="Add assignee" />}
              />

              <Stack direction="row" spacing={1.5}>
                <TextField fullWidth size="small" type="date" label="Start Date" InputLabelProps={{ shrink: true }}
                  value={task.startDate ? task.startDate.slice(0, 10) : ""}
                  onChange={(e) => patch({ startDate: e.target.value || null })}
                />
                <TextField fullWidth size="small" type="date" label="Due Date" InputLabelProps={{ shrink: true }}
                  value={task.dueDate ? task.dueDate.slice(0, 10) : ""}
                  onChange={(e) => patch({ dueDate: e.target.value || null })}
                />
              </Stack>

              <Stack direction="row" spacing={1.5}>
                <TextField fullWidth size="small" type="number" label="Estimate (hrs)"
                  value={task.estimateHours || 0}
                  onChange={(e) => patch({ estimateHours: Number(e.target.value) || 0 }, false)}
                />
                <TextField fullWidth size="small" type="number" label="Actual (hrs)"
                  value={task.actualHours || 0}
                  onChange={(e) => patch({ actualHours: Number(e.target.value) || 0 }, false)}
                />
                <TextField fullWidth size="small" type="number" label="Points"
                  value={task.storyPoints || 0}
                  onChange={(e) => patch({ storyPoints: Number(e.target.value) || 0 }, false)}
                />
              </Stack>

              <TextField
                fullWidth multiline minRows={3} size="small" label="Description"
                value={task.description || ""}
                onChange={(e) => setTask((t) => ({ ...t, description: e.target.value }))}
                onBlur={() => patch({ description: task.description }, false)}
              />

              {task.status === "blocked" && (
                <TextField
                  fullWidth size="small" label="Blocked reason"
                  value={task.blockedReason || ""}
                  onChange={(e) => setTask((t) => ({ ...t, blockedReason: e.target.value }))}
                  onBlur={() => patch({ blockedReason: task.blockedReason }, false)}
                  InputProps={{ startAdornment: <BlockOutlinedIcon fontSize="small" sx={{ color: "error.main", mr: 1 }} /> }}
                />
              )}

              <Divider />

              <Box>
                <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                  <LinkOutlinedIcon fontSize="small" />
                  <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Dependencies</Typography>
                </Stack>
                {(task.dependencies?.outgoing?.length || 0) + (task.dependencies?.incoming?.length || 0) === 0 ? (
                  <Typography sx={{ fontSize: 12, color: "text.secondary", fontStyle: "italic", mb: 1.5 }}>
                    No dependencies yet.
                  </Typography>
                ) : (
                  <Stack spacing={1} mb={1.5}>
                    {(task.dependencies?.outgoing || []).map((d) => (
                      <DepRow key={d._id} dep={d} direction="out" onRemove={() => removeDependency(d._id)} />
                    ))}
                    {(task.dependencies?.incoming || []).map((d) => (
                      <DepRow key={d._id} dep={d} direction="in" onRemove={() => removeDependency(d._id)} />
                    ))}
                  </Stack>
                )}
                <Stack direction="row" spacing={1}>
                  <TextField
                    select size="small" value={depType} onChange={(e) => setDepType(e.target.value)}
                    sx={{ width: 140 }}
                  >
                    {DEP_TYPES.map((d) => <MenuItem key={d.v} value={d.v}>{d.l}</MenuItem>)}
                  </TextField>
                  <TextField
                    select size="small" value={depTargetId} onChange={(e) => setDepTargetId(e.target.value)}
                    sx={{ flex: 1 }} placeholder="Task…"
                  >
                    <MenuItem value="">Choose task…</MenuItem>
                    {projectTasks.filter((t) => t._id !== task._id).map((t) => (
                      <MenuItem key={t._id} value={t._id}>[{t.key}] {t.title.slice(0, 50)}</MenuItem>
                    ))}
                  </TextField>
                  <Button variant="outlined" size="small" startIcon={<AddIcon />} onClick={addDependency} disabled={!depTargetId}>
                    Link
                  </Button>
                </Stack>
              </Box>

              <Divider />

              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 1.5 }}>
                  Comments ({task.comments?.length || 0})
                </Typography>
                <Stack spacing={1.5} mb={1.5}>
                  {(task.comments || []).map((c) => (
                    <Box key={c._id} sx={{ p: 1.5, borderRadius: 2, bgcolor: "background.default", border: "1px solid", borderColor: "divider" }}>
                      <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                        <Avatar sx={{ width: 22, height: 22, fontSize: 10, bgcolor: "primary.main" }}>
                          {(c.authorName || "U").slice(0, 1).toUpperCase()}
                        </Avatar>
                        <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{c.authorName}</Typography>
                        <Typography sx={{ fontSize: 10, color: "text.secondary" }}>• {formatDateTime(c.createdAt)}</Typography>
                      </Stack>
                      <Typography sx={{ fontSize: 13, whiteSpace: "pre-wrap" }}>{c.text}</Typography>
                    </Box>
                  ))}
                </Stack>
                <Stack direction="row" spacing={1}>
                  <TextField
                    fullWidth size="small" placeholder="Write a comment…" multiline maxRows={3}
                    value={comment} onChange={(e) => setComment(e.target.value)}
                  />
                  <Button variant="contained" size="small" onClick={addComment} startIcon={<SendOutlinedIcon />} disabled={!comment.trim()}>
                    Post
                  </Button>
                </Stack>
              </Box>

              {task.activity?.length > 0 && (
                <>
                  <Divider />
                  <Box>
                    <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 1 }}>Activity</Typography>
                    <Stack spacing={0.5}>
                      {task.activity.slice().reverse().slice(0, 10).map((a) => (
                        <Typography key={a._id} sx={{ fontSize: 11, color: "text.secondary" }}>
                          <b>{a.actorName || "System"}</b> {a.action.replace(/_/g, " ")} {a.from ? `from "${a.from}" ` : ""}
                          {a.to ? `to "${a.to}"` : ""} • {formatDateTime(a.at)}
                        </Typography>
                      ))}
                    </Stack>
                  </Box>
                </>
              )}
            </Stack>
          </Box>

          <Box sx={{ p: 2, borderTop: "1px solid", borderColor: "divider", display: "flex", justifyContent: "space-between" }}>
            <Button startIcon={<DeleteOutlineOutlinedIcon />} color="error" onClick={deleteTask}>
              Delete
            </Button>
            <Button variant="contained" onClick={onClose}>Done</Button>
          </Box>
        </Box>
      )}
    </Drawer>
  );
}

function DepRow({ dep, direction, onRemove }) {
  const t = direction === "out" ? dep.toTask : dep.fromTask;
  if (!t) return null;
  const statusInfo = STATUS_META[t.status] || STATUS_META.backlog;
  return (
    <Box sx={{ p: 1.25, borderRadius: 2, border: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", gap: 1 }}>
      <Tooltip title={`${direction === "out" ? "Outgoing" : "Incoming"}: ${dep.type.replace("_", " ")}`}>
        {direction === "out" ? <ArrowForwardIcon fontSize="small" color="warning" /> : <ArrowBackIcon fontSize="small" color="info" />}
      </Tooltip>
      <Chip label={dep.type.replace("_", " ")} size="small" sx={{ height: 18, fontSize: 10, bgcolor: direction === "out" ? "#FEF3C7" : "#DBEAFE", color: direction === "out" ? "#92400E" : "#1E40AF", fontWeight: 700, textTransform: "uppercase" }} />
      <Typography sx={{ flex: 1, fontSize: 12, fontWeight: 500, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        [{t.key}] {t.title}
      </Typography>
      <Chip label={statusInfo.label} size="small" sx={{ height: 18, fontSize: 9, bgcolor: statusInfo.bg, color: statusInfo.color, fontWeight: 700 }} />
      <IconButton size="small" onClick={onRemove} sx={{ color: "error.main" }}><CloseIcon fontSize="small" /></IconButton>
    </Box>
  );
}
