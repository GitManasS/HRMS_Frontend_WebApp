import React, { useMemo } from "react";
import { Box, Chip, Stack, Typography } from "@mui/material";
import { STATUS_META, teamColor } from "./pmUtils";

export default function DependencyGraph({ tasks, dependencies, onTaskClick }) {
  const { nodes, edges, width, height, teamBands } = useMemo(() => {
    if (!tasks.length) return { nodes: [], edges: [], width: 0, height: 0, teamBands: [] };

    // Group by team for swim lanes
    const byTeam = {};
    tasks.forEach((t) => {
      const key = t.team?._id || "__none__";
      (byTeam[key] ||= { id: key, name: t.team?.name || "Unassigned", code: t.team?.code, color: t.team?.color || teamColor(t.team?.type), tasks: [] }).tasks.push(t);
    });

    // Topological sort within each team to assign columns
    const adjList = {};
    tasks.forEach((t) => adjList[t._id] = []);
    dependencies.forEach((d) => {
      if (adjList[d.fromTask]) adjList[d.fromTask].push(d.toTask);
    });
    const depth = {};
    const computeDepth = (id, visiting = new Set()) => {
      if (depth[id] !== undefined) return depth[id];
      if (visiting.has(id)) return 0;
      visiting.add(id);
      const outEdges = adjList[id] || [];
      const max = outEdges.length ? Math.max(...outEdges.map((to) => computeDepth(to, visiting))) : -1;
      depth[id] = max + 1;
      return depth[id];
    };
    tasks.forEach((t) => computeDepth(t._id));
    const maxDepth = Math.max(0, ...Object.values(depth));

    const colWidth = 200;
    const rowHeight = 60;
    const teamLabelWidth = 120;

    // Layout: each team is a band, tasks positioned by (maxDepth - depth) as column
    const nodesArr = [];
    const teamBandsArr = [];
    let y = 20;
    Object.values(byTeam).forEach((team, ti) => {
      const bandTop = y;
      team.tasks.forEach((t, i) => {
        const col = maxDepth - depth[t._id];
        const x = teamLabelWidth + col * colWidth + 10;
        nodesArr.push({
          id: t._id, task: t,
          x, y: y + i * rowHeight,
          teamColor: team.color,
        });
      });
      const bandBottom = y + team.tasks.length * rowHeight;
      teamBandsArr.push({ ...team, top: bandTop, bottom: bandBottom });
      y = bandBottom + 10;
    });

    const nodesById = Object.fromEntries(nodesArr.map((n) => [n.id, n]));
    const edgesArr = dependencies
      .map((d) => ({
        from: nodesById[d.fromTask], to: nodesById[d.toTask], type: d.type,
      }))
      .filter((e) => e.from && e.to);

    const totalW = teamLabelWidth + (maxDepth + 1) * colWidth + 40;
    const totalH = y;
    return { nodes: nodesArr, edges: edgesArr, width: totalW, height: totalH, teamBands: teamBandsArr };
  }, [tasks, dependencies]);

  if (!nodes.length) {
    return (
      <Box sx={{ textAlign: "center", py: 6, color: "text.secondary" }}>
        <Typography>No tasks to visualize.</Typography>
      </Box>
    );
  }

  const crossTeamCount = edges.filter((e) => {
    const ft = e.from.task.team?._id;
    const tt = e.to.task.team?._id;
    return ft && tt && ft !== tt;
  }).length;

  return (
    <Box>
      <Stack direction="row" spacing={1} mb={2} flexWrap="wrap" useFlexGap>
        <Chip label={`${nodes.length} tasks`} sx={{ fontWeight: 700 }} />
        <Chip label={`${edges.length} dependencies`} sx={{ fontWeight: 700, bgcolor: "#F4EDFA", color: "#6C50BF" }} />
        <Chip label={`${crossTeamCount} cross-team`} sx={{ fontWeight: 700, bgcolor: "#FEF3C7", color: "#92400E" }} />
        <Box sx={{ flex: 1 }} />
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Box sx={{ width: 12, height: 2, bgcolor: "#EF4444" }} />
            <Typography variant="caption">Blocks</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Box sx={{ width: 12, height: 2, bgcolor: "#6C50BF", borderStyle: "dashed" }} />
            <Typography variant="caption">Depends on</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Box sx={{ width: 12, height: 2, bgcolor: "#9CA3AF", borderStyle: "dotted" }} />
            <Typography variant="caption">Related</Typography>
          </Box>
        </Stack>
      </Stack>

      <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "auto", bgcolor: "background.paper", maxHeight: "70vh" }}>
        <svg width={width} height={height}>
          <defs>
            <marker id="arrow-blocks" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#EF4444" />
            </marker>
            <marker id="arrow-depends" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#6C50BF" />
            </marker>
            <marker id="arrow-related" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#9CA3AF" />
            </marker>
          </defs>

          {/* Team bands */}
          {teamBands.map((band) => (
            <g key={band.id}>
              <rect
                x={0} y={band.top} width={width} height={band.bottom - band.top}
                fill={`${band.color}08`}
              />
              <rect x={0} y={band.top} width={120} height={band.bottom - band.top} fill={`${band.color}20`} />
              <text x={12} y={band.top + 20} style={{ fontSize: 11, fontWeight: 700, fill: band.color, textTransform: "uppercase" }}>
                {band.code || "—"}
              </text>
              <text x={12} y={band.top + 36} style={{ fontSize: 10, fill: "#64748B" }}>
                {band.name.slice(0, 18)}
              </text>
            </g>
          ))}

          {/* Edges */}
          {edges.map((e, i) => {
            const color = e.type === "blocks" ? "#EF4444" : e.type === "depends_on" ? "#6C50BF" : "#9CA3AF";
            const marker = e.type === "blocks" ? "arrow-blocks" : e.type === "depends_on" ? "arrow-depends" : "arrow-related";
            const dashArray = e.type === "blocks" ? "none" : e.type === "depends_on" ? "5,3" : "2,3";
            const x1 = e.from.x + 160, y1 = e.from.y + 25;
            const x2 = e.to.x, y2 = e.to.y + 25;
            const midX = (x1 + x2) / 2;
            return (
              <path
                key={i}
                d={`M${x1},${y1} C${midX},${y1} ${midX},${y2} ${x2},${y2}`}
                stroke={color} strokeWidth="1.5" fill="none" markerEnd={`url(#${marker})`} strokeDasharray={dashArray}
                opacity="0.8"
              />
            );
          })}

          {/* Nodes */}
          {nodes.map((n) => {
            const statusInfo = STATUS_META[n.task.status] || STATUS_META.backlog;
            const isBlocked = n.task.status === "blocked";
            return (
              <g
                key={n.id}
                onClick={() => onTaskClick?.(n.id)}
                style={{ cursor: "pointer" }}
                transform={`translate(${n.x}, ${n.y})`}
              >
                <rect
                  width={170} height={50} rx={6}
                  fill="#fff" stroke={isBlocked ? "#EF4444" : n.teamColor} strokeWidth={isBlocked ? 2 : 1.5}
                />
                <rect width={4} height={50} rx={2} fill={n.teamColor} />
                <text x={12} y={18} style={{ fontSize: 10, fontWeight: 700, fontFamily: "monospace", fill: "#64748B" }}>
                  {n.task.key}
                </text>
                <rect x={60} y={7} width={48} height={14} rx={3} fill={statusInfo.bg} />
                <text x={84} y={17} textAnchor="middle" style={{ fontSize: 9, fontWeight: 700, fill: statusInfo.color, textTransform: "uppercase" }}>
                  {statusInfo.label}
                </text>
                <text x={12} y={34} style={{ fontSize: 11, fontWeight: 500, fill: "#1E293B" }}>
                  {(n.task.title || "").slice(0, 26)}{(n.task.title || "").length > 26 ? "…" : ""}
                </text>
                <text x={12} y={45} style={{ fontSize: 9, fill: "#64748B" }}>
                  {n.task.priority?.toUpperCase()} · {n.task.storyPoints || 0}pt
                </text>
              </g>
            );
          })}
        </svg>
      </Box>
    </Box>
  );
}
