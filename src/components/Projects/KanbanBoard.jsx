import React, { useMemo, useState } from "react";
import { Avatar, AvatarGroup, Box, Chip, Stack, Typography } from "@mui/material";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import {
  BOARD_COLUMNS, STATUS_META, PRIORITY_META, TYPE_META, teamColor, formatDate,
} from "./pmUtils";

export default function KanbanBoard({ tasks, onTaskClick, onChange, groupBy = "status" }) {
  const [dragging, setDragging] = useState(null);
  const [overCol, setOverCol] = useState(null);

  const columns = useMemo(() => {
    if (groupBy === "team") {
      const teamMap = new Map();
      tasks.forEach((t) => {
        const key = t.team?._id || "__none__";
        if (!teamMap.has(key)) teamMap.set(key, { id: key, label: t.team?.name || "Unassigned", color: t.team?.color || teamColor(t.team?.type), tasks: [] });
        teamMap.get(key).tasks.push(t);
      });
      return Array.from(teamMap.values());
    }
    return BOARD_COLUMNS.map((s) => ({
      id: s, label: STATUS_META[s].label, color: STATUS_META[s].color, bg: STATUS_META[s].bg,
      tasks: tasks.filter((t) => t.status === s),
    }));
  }, [tasks, groupBy]);

  const handleDragStart = (task) => setDragging(task);
  const handleDragOver = (colId, e) => {
    e.preventDefault();
    setOverCol(colId);
  };
  const handleDrop = async (colId) => {
    setOverCol(null);
    if (!dragging || groupBy !== "status" || dragging.status === colId) { setDragging(null); return; }
    try {
      await api.patch(endpoints.pm.moveTask(dragging._id), { status: colId });
      toast.success(`Moved to ${STATUS_META[colId].label}`);
      onChange?.();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setDragging(null); }
  };

  return (
    <Box sx={{ display: "flex", gap: 2, overflowX: "auto", pb: 1 }}>
      {columns.map((col) => (
        <Box
          key={col.id}
          onDragOver={(e) => handleDragOver(col.id, e)}
          onDrop={() => handleDrop(col.id)}
          sx={{
            minWidth: 280, width: 280, flexShrink: 0, borderRadius: 3,
            bgcolor: overCol === col.id ? `${col.color}20` : "background.default",
            border: "1px solid", borderColor: overCol === col.id ? col.color : "divider",
            transition: "all 0.15s",
          }}
        >
          <Box sx={{ px: 1.5, py: 1.25, borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", gap: 1 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: col.color }} />
            <Typography sx={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, flex: 1 }}>
              {col.label}
            </Typography>
            <Chip label={col.tasks.length} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 700, bgcolor: `${col.color}20`, color: col.color }} />
          </Box>
          <Box sx={{ p: 1, minHeight: 120, maxHeight: "calc(100vh - 300px)", overflowY: "auto" }}>
            <Stack spacing={1}>
              {col.tasks.map((t) => (
                <TaskCard
                  key={t._id} task={t}
                  onClick={() => onTaskClick?.(t._id)}
                  draggable={groupBy === "status"}
                  onDragStart={() => handleDragStart(t)}
                />
              ))}
              {col.tasks.length === 0 && (
                <Typography sx={{ fontSize: 11, color: "text.secondary", fontStyle: "italic", textAlign: "center", py: 3 }}>
                  No tasks here
                </Typography>
              )}
            </Stack>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function TaskCard({ task, onClick, draggable, onDragStart }) {
  const prioInfo = PRIORITY_META[task.priority];
  const typeInfo = TYPE_META[task.type];
  const team = task.team;
  const depCount = (task.dependencies?.outgoing?.length || 0) + (task.dependencies?.incoming?.length || 0);
  const overdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done";

  return (
    <Box
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={onClick}
      sx={{
        cursor: "pointer", borderRadius: 2, p: 1.25,
        bgcolor: "background.paper", border: "1px solid", borderColor: "divider",
        borderLeft: `3px solid ${team?.color || teamColor(team?.type) || "#9CA3AF"}`,
        transition: "all 0.15s",
        "&:hover": { boxShadow: "0 2px 8px rgba(0,0,0,0.08)", borderColor: "primary.main" },
        "&:active": { cursor: draggable ? "grabbing" : "pointer" },
      }}
    >
      <Stack direction="row" spacing={0.5} alignItems="center" mb={0.5} flexWrap="wrap" useFlexGap>
        <Typography sx={{ fontSize: 10, fontFamily: "monospace", color: "text.secondary", fontWeight: 700 }}>
          {task.key}
        </Typography>
        <Chip label={typeInfo?.label} size="small" sx={{ height: 16, fontSize: 9, bgcolor: `${typeInfo?.color}15`, color: typeInfo?.color, fontWeight: 700, "& .MuiChip-label": { px: 0.75 } }} />
        {team && (
          <Chip label={team.code} size="small" sx={{ height: 16, fontSize: 9, fontFamily: "monospace", bgcolor: `${team.color || teamColor(team.type)}15`, color: team.color || teamColor(team.type), fontWeight: 700, "& .MuiChip-label": { px: 0.75 } }} />
        )}
      </Stack>
      <Typography sx={{ fontSize: 13, fontWeight: 500, lineHeight: 1.35, mb: 1 }}>
        {task.title}
      </Typography>
      <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
        <Chip
          label={prioInfo?.label} size="small"
          sx={{ height: 18, fontSize: 9, bgcolor: `${prioInfo?.color}15`, color: prioInfo?.color, fontWeight: 700 }}
        />
        {task.storyPoints > 0 && (
          <Chip label={`${task.storyPoints}pt`} size="small" sx={{ height: 18, fontSize: 9, bgcolor: "action.hover", fontWeight: 700 }} />
        )}
        {depCount > 0 && (
          <Chip icon={<LinkOutlinedIcon sx={{ fontSize: "10px !important" }} />} label={depCount} size="small"
            sx={{ height: 18, fontSize: 9, bgcolor: "#FEF3C7", color: "#92400E", fontWeight: 700, "& .MuiChip-icon": { ml: 0.25, color: "#92400E" } }}
          />
        )}
        {task.status === "blocked" && <BlockOutlinedIcon sx={{ fontSize: 14, color: "error.main" }} />}
        <Box sx={{ flex: 1 }} />
        {task.assignees?.length > 0 && (
          <AvatarGroup max={3} sx={{ "& .MuiAvatar-root": { width: 20, height: 20, fontSize: 9, border: "1.5px solid #fff" } }}>
            {task.assignees.map((a) => (
              <Avatar key={a.employeeid} src={a.profilePicture} sx={{ bgcolor: "primary.main" }}>
                {(a.name || "U").slice(0, 1).toUpperCase()}
              </Avatar>
            ))}
          </AvatarGroup>
        )}
      </Stack>
      {task.dueDate && (
        <Typography sx={{ fontSize: 10, mt: 0.5, color: overdue ? "error.main" : "text.secondary", fontWeight: overdue ? 700 : 500 }}>
          {overdue ? "⚠ " : ""}Due {formatDate(task.dueDate)}
        </Typography>
      )}
    </Box>
  );
}
