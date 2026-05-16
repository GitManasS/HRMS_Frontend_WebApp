import React, { useMemo } from "react";
import { Box, Chip, Stack, Tooltip, Typography } from "@mui/material";
import { STATUS_META, TYPE_META, teamColor, formatDate } from "./pmUtils";

const DAY_PX = 28;
const ROW_HEIGHT = 36;

export default function GanttChart({ tasks, onTaskClick, rangeStart, rangeEnd }) {
  const { days, bars, months } = useMemo(() => {
    const tasksWithDates = tasks.filter((t) => t.startDate || t.dueDate).map((t) => ({
      ...t,
      effStart: new Date(t.startDate || t.dueDate),
      effEnd: new Date(t.dueDate || t.startDate),
    }));

    if (tasksWithDates.length === 0 && (!rangeStart || !rangeEnd)) return { days: [], bars: [], months: [] };

    const allDates = tasksWithDates.flatMap((t) => [t.effStart, t.effEnd]);
    if (rangeStart) allDates.push(new Date(rangeStart));
    if (rangeEnd) allDates.push(new Date(rangeEnd));
    allDates.push(new Date()); // include today

    const min = new Date(Math.min(...allDates));
    const max = new Date(Math.max(...allDates));
    min.setDate(min.getDate() - 3);
    max.setDate(max.getDate() + 3);
    min.setHours(0, 0, 0, 0);
    max.setHours(0, 0, 0, 0);

    const daysArr = [];
    const cursor = new Date(min);
    while (cursor <= max) {
      daysArr.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }

    const barsArr = tasksWithDates.map((t) => {
      const startDay = Math.floor((t.effStart - min) / 86400000);
      const endDay = Math.floor((t.effEnd - min) / 86400000);
      const widthDays = Math.max(endDay - startDay + 1, 1);
      return {
        ...t,
        startDay, widthDays,
        color: t.team?.color || teamColor(t.team?.type) || "#9CA3AF",
      };
    }).sort((a, b) => a.startDay - b.startDay);

    // Month headers
    const monthsArr = [];
    let currentMonthKey = null;
    daysArr.forEach((d, i) => {
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (key !== currentMonthKey) {
        monthsArr.push({ label: d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }), startCol: i, span: 1 });
        currentMonthKey = key;
      } else {
        monthsArr[monthsArr.length - 1].span += 1;
      }
    });

    return { days: daysArr, bars: barsArr, months: monthsArr };
  }, [tasks, rangeStart, rangeEnd]);

  if (bars.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 6, color: "text.secondary" }}>
        <Typography>No tasks with dates to show on timeline.</Typography>
        <Typography variant="caption">Set start or due dates on tasks to visualize them here.</Typography>
      </Box>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayCol = days.findIndex((d) => d.getTime() === today.getTime());

  // Build dependency arrows
  const taskRowIndex = Object.fromEntries(bars.map((b, i) => [b._id, i]));
  const deps = [];
  bars.forEach((b) => {
    (b.dependencies?.outgoing || []).forEach((d) => {
      const toId = typeof d.toTask === "string" ? d.toTask : d.toTask?._id;
      if (!toId || !(toId in taskRowIndex)) return;
      deps.push({
        from: b, to: bars[taskRowIndex[toId]], type: d.type,
      });
    });
  });

  const leftColWidth = 260;
  const totalWidth = days.length * DAY_PX;
  const totalHeight = bars.length * ROW_HEIGHT + 60;

  return (
    <Box sx={{ position: "relative", border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden", bgcolor: "background.paper" }}>
      <Box sx={{ display: "flex" }}>
        {/* Left task list */}
        <Box sx={{ width: leftColWidth, flexShrink: 0, borderRight: "1px solid", borderColor: "divider" }}>
          <Box sx={{ height: 60, bgcolor: "#F4EDFA", display: "flex", alignItems: "center", px: 2, borderBottom: "1px solid", borderColor: "divider" }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Task</Typography>
          </Box>
          {bars.map((b) => (
            <Box
              key={b._id}
              onClick={() => onTaskClick?.(b._id)}
              sx={{
                height: ROW_HEIGHT, display: "flex", alignItems: "center", gap: 1, px: 1.5,
                borderBottom: "1px solid", borderColor: "divider", cursor: "pointer",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <Box sx={{ width: 3, height: 20, borderRadius: 0.5, bgcolor: b.color }} />
              <Typography sx={{ fontSize: 11, fontFamily: "monospace", color: "text.secondary", flexShrink: 0 }}>{b.key}</Typography>
              <Typography sx={{ fontSize: 12, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {b.title}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Timeline */}
        <Box sx={{ overflowX: "auto", flex: 1 }}>
          <Box sx={{ width: totalWidth, position: "relative" }}>
            {/* Month row */}
            <Box sx={{ display: "flex", height: 30, bgcolor: "#F4EDFA", borderBottom: "1px solid", borderColor: "divider" }}>
              {months.map((m, i) => (
                <Box key={i} sx={{ width: m.span * DAY_PX, flexShrink: 0, display: "flex", alignItems: "center", px: 1, borderRight: "1px solid", borderColor: "divider" }}>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>
                    {m.label}
                  </Typography>
                </Box>
              ))}
            </Box>
            {/* Day row */}
            <Box sx={{ display: "flex", height: 30, borderBottom: "1px solid", borderColor: "divider" }}>
              {days.map((d, i) => {
                const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                return (
                  <Box key={i} sx={{
                    width: DAY_PX, flexShrink: 0, textAlign: "center",
                    bgcolor: isWeekend ? "action.hover" : "transparent",
                    borderRight: "1px solid", borderColor: "divider",
                    fontSize: 10, fontWeight: 600, pt: 0.75, color: isWeekend ? "text.secondary" : "text.primary",
                  }}>
                    {d.getDate()}
                  </Box>
                );
              })}
            </Box>

            {/* Bars */}
            <Box sx={{ position: "relative" }}>
              {bars.map((b, i) => (
                <Box key={b._id} sx={{ height: ROW_HEIGHT, position: "relative", borderBottom: "1px solid", borderColor: "divider" }}>
                  {/* Weekend stripes */}
                  {days.map((d, di) => {
                    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                    if (!isWeekend) return null;
                    return <Box key={di} sx={{ position: "absolute", left: di * DAY_PX, top: 0, bottom: 0, width: DAY_PX, bgcolor: "action.hover" }} />;
                  })}
                  {/* Bar */}
                  <Tooltip title={
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: 12 }}>[{b.key}] {b.title}</Typography>
                      <Typography sx={{ fontSize: 11 }}>{formatDate(b.effStart)} → {formatDate(b.effEnd)}</Typography>
                      <Typography sx={{ fontSize: 11 }}>Status: {STATUS_META[b.status]?.label} • {b.progressPercent}%</Typography>
                    </Box>
                  }>
                    <Box
                      onClick={() => onTaskClick?.(b._id)}
                      sx={{
                        position: "absolute",
                        left: b.startDay * DAY_PX + 2,
                        width: b.widthDays * DAY_PX - 4,
                        top: 6, height: ROW_HEIGHT - 12,
                        bgcolor: b.color, borderRadius: 1,
                        cursor: "pointer", overflow: "hidden",
                        display: "flex", alignItems: "center", px: 1,
                        boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                        transition: "all 0.15s",
                        "&:hover": { transform: "translateY(-1px)", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" },
                      }}
                    >
                      {/* Progress fill */}
                      <Box sx={{
                        position: "absolute", left: 0, top: 0, bottom: 0,
                        width: `${b.progressPercent || 0}%`,
                        bgcolor: "rgba(255,255,255,0.35)",
                      }} />
                      <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#fff", position: "relative", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {b.key} · {b.progressPercent || 0}%
                      </Typography>
                    </Box>
                  </Tooltip>
                </Box>
              ))}

              {/* Dependency arrows (SVG overlay) */}
              <svg
                style={{ position: "absolute", left: 0, top: 0, width: totalWidth, height: bars.length * ROW_HEIGHT, pointerEvents: "none" }}
              >
                <defs>
                  <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M0,0 L10,5 L0,10 z" fill="#94A3B8" />
                  </marker>
                </defs>
                {deps.map((d, i) => {
                  const fromRow = taskRowIndex[d.from._id];
                  const toRow = taskRowIndex[d.to._id];
                  const x1 = (d.from.startDay + d.from.widthDays) * DAY_PX - 2;
                  const y1 = fromRow * ROW_HEIGHT + ROW_HEIGHT / 2;
                  const x2 = d.to.startDay * DAY_PX + 2;
                  const y2 = toRow * ROW_HEIGHT + ROW_HEIGHT / 2;
                  const midX = x1 + 12;
                  return (
                    <path
                      key={i}
                      d={`M${x1},${y1} L${midX},${y1} L${midX},${y2} L${x2},${y2}`}
                      stroke="#94A3B8" strokeWidth="1.5" fill="none" markerEnd="url(#arrow)" strokeDasharray="3,2"
                    />
                  );
                })}
              </svg>

              {/* Today line */}
              {todayCol >= 0 && (
                <Box sx={{
                  position: "absolute", top: 0, bottom: 0,
                  left: todayCol * DAY_PX + DAY_PX / 2,
                  width: 2, bgcolor: "#EF4444", zIndex: 5,
                  "&::before": { content: '"Today"', position: "absolute", top: -22, left: -18, fontSize: 9, fontWeight: 700, color: "#EF4444", bgcolor: "#fff", px: 0.5, borderRadius: 0.5, border: "1px solid #EF4444" },
                }} />
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
