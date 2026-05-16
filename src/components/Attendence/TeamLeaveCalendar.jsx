import React, { useEffect, useMemo, useState } from "react";
import { Avatar, Box, Chip, Stack, Tooltip, Typography } from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, SectionCard, EmptyState } from "../ui";

function daysOfMonth(year, month) {
  const days = [];
  const last = new Date(year, month + 1, 0).getDate();
  for (let i = 1; i <= last; i++) days.push(new Date(year, month, i));
  return days;
}

export default function TeamLeaveCalendar() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState(() => new Date());

  const load = async () => {
    setLoading(true);
    try {
      const from = new Date(cursor.getFullYear(), cursor.getMonth(), 1).toISOString();
      const to = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0, 23, 59).toISOString();
      const res = await api.get(`${endpoints.attendanceAdv.teamCalendar}?from=${from}&to=${to}`);
      setLeaves(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [cursor]);

  const days = daysOfMonth(cursor.getFullYear(), cursor.getMonth());
  const byDate = useMemo(() => {
    const map = {};
    for (const l of leaves) {
      const start = new Date(l.startDate);
      const end = new Date(l.endDate);
      for (let d = new Date(start); d <= end; d = new Date(d.getTime() + 86400000)) {
        const k = d.toISOString().slice(0, 10);
        (map[k] ||= []).push(l);
      }
    }
    return map;
  }, [leaves]);

  const goto = (delta) => {
    const next = new Date(cursor);
    next.setMonth(next.getMonth() + delta);
    setCursor(next);
  };

  return (
    <Box p={3}>
      <PageHeader title="Team Leave Calendar" subtitle="See who's out when — plan coverage"
        icon={<CalendarMonthIcon />}
        actions={[
          <Chip key="prev" label="◀ Prev" onClick={() => goto(-1)} clickable />,
          <Chip key="label" label={cursor.toLocaleDateString("en-IN", { month: "long", year: "numeric" })} color="primary" />,
          <Chip key="next" label="Next ▶" onClick={() => goto(1)} clickable />,
        ]} />

      <SectionCard>
        {loading ? <Typography>Loading...</Typography>
          : leaves.length === 0 ? <EmptyState title="No leaves this month" description="Nobody in your view has approved leave in this period" />
          : (
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1 }}>
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <Box key={d} sx={{ p: 1, textAlign: "center", fontWeight: 700, color: "text.secondary", fontSize: 12 }}>{d}</Box>
              ))}
              {Array.from({ length: days[0].getDay() }).map((_, i) => <Box key={`b${i}`} />)}
              {days.map((d) => {
                const k = d.toISOString().slice(0, 10);
                const list = byDate[k] || [];
                const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                return (
                  <Box key={k} sx={{ minHeight: 90, p: 1, borderRadius: 1, border: "1px solid", borderColor: "divider", bgcolor: isWeekend ? "action.hover" : "background.paper" }}>
                    <Typography variant="caption" fontWeight={600}>{d.getDate()}</Typography>
                    <Stack spacing={0.5} mt={0.5}>
                      {list.slice(0, 3).map((l) => (
                        <Tooltip key={l._id} title={`${l.employee?.name} • ${l.leaveType}`}>
                          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ bgcolor: "primary.lighter", px: 0.5, py: 0.25, borderRadius: 0.5 }}>
                            <Avatar src={l.employee?.profilePicture} sx={{ width: 16, height: 16, fontSize: 10 }}>{(l.employee?.name || "").slice(0, 1)}</Avatar>
                            <Typography variant="caption" noWrap sx={{ fontSize: 10 }}>{l.employee?.name}</Typography>
                          </Stack>
                        </Tooltip>
                      ))}
                      {list.length > 3 && <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>+{list.length - 3} more</Typography>}
                    </Stack>
                  </Box>
                );
              })}
            </Box>
          )}
      </SectionCard>
    </Box>
  );
}
