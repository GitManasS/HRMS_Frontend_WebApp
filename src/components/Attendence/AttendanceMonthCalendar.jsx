import React, { useMemo } from "react";
import {
  Box, Button, Chip, Divider, Grid, IconButton, Stack, Tooltip, Typography,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LoginOutlinedIcon from "@mui/icons-material/LoginOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import AvTimerOutlinedIcon from "@mui/icons-material/AvTimerOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import BeachAccessOutlinedIcon from "@mui/icons-material/BeachAccessOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import { EmptyState } from "../ui";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHIFT_START_HOUR = 9.5;

export function hoursOf(w) {
  if (!w) return 0;
  return (w.hours || 0) + (w.minutes || 0) / 60 + (w.seconds || 0) / 3600;
}

function fmtTime(d) {
  if (!d) return "—";
  return new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function dateKey(d) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function useAttendanceCalendarData(records, holidays, viewDate, today) {
  const byDate = useMemo(() => {
    const map = {};
    records.forEach((r) => {
      const d = new Date(r.checkInTime || r.createdAt);
      map[dateKey(d)] = r;
    });
    return map;
  }, [records]);

  const holidayByDate = useMemo(() => {
    const map = {};
    holidays.forEach((h) => {
      const d = new Date(h.date);
      map[dateKey(d)] = h;
    });
    return map;
  }, [holidays]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
    const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), d);
      const key = dateKey(date);
      cells.push({ date, record: byDate[key], holiday: holidayByDate[key] });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewDate, byDate, holidayByDate]);

  const monthStats = useMemo(() => {
    const mStart = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const mEnd = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
    const monthRecords = records.filter((r) => {
      const rd = new Date(r.checkInTime || r.createdAt);
      return rd >= mStart && rd < mEnd;
    });
    let present = 0, halfDays = 0, late = 0, overtime = 0, totalHours = 0;
    monthRecords.forEach((r) => {
      if (!r.checkInTime) return;
      const h = hoursOf(r.workingHours);
      totalHours += h;
      if (h >= 4) present += 1;
      else if (h > 0) halfDays += 1;
      const ci = new Date(r.checkInTime);
      const ciMin = ci.getHours() * 60 + ci.getMinutes();
      if (ciMin > SHIFT_START_HOUR * 60 + 15) late += 1;
      if (h > 8) overtime += h - 8;
    });

    const isCurrent = viewDate.getMonth() === today.getMonth() && viewDate.getFullYear() === today.getFullYear();
    const endDate = isCurrent ? today : new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);
    let workingDays = 0;
    for (let d = new Date(mStart); d <= endDate; d.setDate(d.getDate() + 1)) {
      if (d.getDay() === 0 || d.getDay() === 6) continue;
      if (holidayByDate[dateKey(d)]) continue;
      workingDays += 1;
    }

    const absent = Math.max(0, workingDays - present - halfDays);
    const punctuality = monthRecords.length > 0 ? Math.round(((monthRecords.length - late) / monthRecords.length) * 100) : 100;
    const attendanceRate = workingDays > 0 ? Math.round((present / workingDays) * 100) : 0;
    const avgHours = monthRecords.length ? totalHours / monthRecords.length : 0;

    return {
      present, halfDays, late, overtime: overtime.toFixed(1), absent,
      workingDays, totalHours, avgHours, punctuality, attendanceRate,
    };
  }, [records, viewDate, today, holidayByDate]);

  return { byDate, holidayByDate, calendarCells, monthStats };
}

export default function AttendanceMonthCalendar({
  records,
  holidays,
  viewDate,
  onViewDateChange,
  selectedDate,
  onSelectDate,
  today = new Date(),
  headerExtra,
}) {
  const { calendarCells, monthStats } = useAttendanceCalendarData(records, holidays, viewDate, today);

  const isCurrentMonth = viewDate.getMonth() === today.getMonth() && viewDate.getFullYear() === today.getFullYear();

  const goPrev = () => onViewDateChange(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const goNext = () => onViewDateChange(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  const goToday = () => {
    onViewDateChange(new Date(today.getFullYear(), today.getMonth(), 1));
    onSelectDate(today);
  };

  const selectedRecord = useMemo(() => {
    const key = dateKey(selectedDate);
    const map = {};
    records.forEach((r) => {
      const d = new Date(r.checkInTime || r.createdAt);
      map[dateKey(d)] = r;
    });
    return map[key];
  }, [selectedDate, records]);

  const selectedHoliday = useMemo(() => {
    const map = {};
    holidays.forEach((h) => {
      const d = new Date(h.date);
      map[dateKey(d)] = h;
    });
    return map[dateKey(selectedDate)];
  }, [selectedDate, holidays]);

  return (
    <Box>
      {/* Month hero strip */}
      <Box
        sx={{
          p: { xs: 2, md: 2.5 },
          mb: 2.5,
          borderRadius: 4,
          background: "linear-gradient(135deg, #1e1b3b 0%, #3d2f7a 50%, #6C50BF 100%)",
          color: "#fff",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 12px 40px rgba(108,80,191,0.25)",
        }}
      >
        <Box sx={{ position: "absolute", right: -40, top: -40, width: 160, height: 160, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.06)" }} />
        <Box sx={{ position: "absolute", left: -20, bottom: -30, width: 120, height: 120, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.04)" }} />

        <Grid container spacing={2} alignItems="center" sx={{ position: "relative" }}>
          <Grid item xs={12} md={4}>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <IconButton onClick={goPrev} size="small" sx={{ color: "#fff", bgcolor: "rgba(255,255,255,0.12)", "&:hover": { bgcolor: "rgba(255,255,255,0.22)" } }}>
                <ChevronLeftIcon />
              </IconButton>
              <Box sx={{ flex: 1, textAlign: "center" }}>
                <Typography sx={{ fontSize: 10, opacity: 0.8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2 }}>
                  Monthly view
                </Typography>
                <Typography sx={{ fontSize: { xs: 20, md: 26 }, fontWeight: 800, lineHeight: 1.1 }}>
                  {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
                </Typography>
              </Box>
              <IconButton onClick={goNext} size="small" sx={{ color: "#fff", bgcolor: "rgba(255,255,255,0.12)", "&:hover": { bgcolor: "rgba(255,255,255,0.22)" } }}>
                <ChevronRightIcon />
              </IconButton>
              {!isCurrentMonth && (
                <Button size="small" onClick={goToday} sx={{ ml: 0.5, color: "#fff", bgcolor: "rgba(255,255,255,0.15)", fontSize: 11, minWidth: 56 }}>
                  Today
                </Button>
              )}
            </Stack>
          </Grid>
          <Grid item xs={12} md={8}>
            <Grid container spacing={1}>
              <MonthStatChip label="Attendance" value={`${monthStats.attendanceRate}%`} sub={`${monthStats.present}/${monthStats.workingDays} days`} />
              <MonthStatChip label="Hours" value={`${monthStats.totalHours.toFixed(0)}h`} sub={`avg ${monthStats.avgHours.toFixed(1)}h`} />
              <MonthStatChip label="On time" value={`${monthStats.punctuality}%`} sub={`${monthStats.late} late`} />
              <MonthStatChip label="Absent" value={monthStats.absent} sub="working days" warn={monthStats.absent > 0} />
            </Grid>
          </Grid>
        </Grid>
        {headerExtra}
      </Box>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          <Box
            sx={{
              p: { xs: 1.5, md: 2.5 },
              borderRadius: 4,
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "divider",
              boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
            }}
          >
            <Grid container spacing={0.75} mb={0.5}>
              {DAY_NAMES.map((d) => (
                <Grid item xs={12 / 7} key={d} sx={{ textAlign: "center" }}>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "text.secondary", letterSpacing: 0.6, py: 0.75 }}>
                    {d}
                  </Typography>
                </Grid>
              ))}
            </Grid>
            <Grid container spacing={0.75}>
              {calendarCells.map((cell, i) => (
                <Grid item xs={12 / 7} key={i}>
                  {cell ? (
                    <CalendarDayCell
                      cell={cell}
                      isSelected={sameDay(cell.date, selectedDate)}
                      isToday={sameDay(cell.date, today)}
                      isFuture={cell.date > today}
                      onClick={() => onSelectDate(cell.date)}
                    />
                  ) : (
                    <Box sx={{ minHeight: { xs: 52, sm: 64, md: 72 } }} />
                  )}
                </Grid>
              ))}
            </Grid>
            <MonthLegend />
          </Box>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Box
            sx={{
              p: 2.5,
              borderRadius: 4,
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: sameDay(selectedDate, today) ? "primary.main" : "divider",
              boxShadow: sameDay(selectedDate, today) ? "0 0 0 1px rgba(108,80,191,0.3)" : "0 2px 12px rgba(0,0,0,0.04)",
              height: "100%",
              minHeight: 280,
            }}
          >
            <Typography sx={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "primary.main", letterSpacing: 0.8 }}>
              {selectedDate.toLocaleDateString("en-IN", { weekday: "long" })}
            </Typography>
            <Typography sx={{ fontSize: 20, fontWeight: 800, mb: 2 }}>
              {selectedDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </Typography>
            <DayDetails record={selectedRecord} holiday={selectedHoliday} date={selectedDate} isFuture={selectedDate > today} />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

function MonthStatChip({ label, value, sub, warn }) {
  return (
    <Grid item xs={6} sm={3}>
      <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)" }}>
        <Typography sx={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", opacity: 0.75, letterSpacing: 0.5 }}>{label}</Typography>
        <Typography sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.1, color: warn ? "#FCA5A5" : "#fff" }}>{value}</Typography>
        <Typography sx={{ fontSize: 10, opacity: 0.75 }}>{sub}</Typography>
      </Box>
    </Grid>
  );
}

function CalendarDayCell({ cell, isSelected, isToday, isFuture, onClick }) {
  const { date, record, holiday } = cell;
  const weekend = date.getDay() === 0 || date.getDay() === 6;
  const hours = record ? hoursOf(record.workingHours) : 0;

  let status = "empty";
  if (isFuture) status = "future";
  else if (holiday) status = "holiday";
  else if (weekend && !record) status = "weekend";
  else if (!record) status = "absent";
  else if (hours >= 8) status = "full";
  else if (hours >= 4) status = "half";
  else status = "short";

  const palette = {
    future: { bg: "transparent", border: "#E8EAED", fg: "#9CA3AF", dot: null },
    holiday: { bg: "linear-gradient(145deg, #FEF9C3 0%, #FDE68A 100%)", border: "#FCD34D", fg: "#92400E", dot: "#F59E0B" },
    weekend: { bg: "#F8F9FB", border: "#E5E7EB", fg: "#6B7280", dot: null },
    absent: { bg: "linear-gradient(145deg, #FEF2F2 0%, #FEE2E2 100%)", border: "#FECACA", fg: "#B91C1C", dot: "#EF4444" },
    full: { bg: "linear-gradient(145deg, #ECFDF5 0%, #D1FAE5 100%)", border: "#6EE7B7", fg: "#047857", dot: "#39C645" },
    half: { bg: "linear-gradient(145deg, #FFFBEB 0%, #FEF3C7 100%)", border: "#FCD34D", fg: "#B45309", dot: "#F59E0B" },
    short: { bg: "linear-gradient(145deg, #FFF7ED 0%, #FFEDD5 100%)", border: "#FDBA74", fg: "#C2410C", dot: "#F97316" },
    empty: { bg: "#FAFAFA", border: "#E5E7EB", fg: "#9CA3AF", dot: null },
  };
  const p = palette[status];

  const ci = record?.checkInTime ? new Date(record.checkInTime) : null;
  const ciMin = ci ? ci.getHours() * 60 + ci.getMinutes() : 0;
  const late = ci && ciMin > SHIFT_START_HOUR * 60 + 15;
  const offsite = record?.checkInSource === "outside" || record?.checkOutSource === "outside";

  return (
    <Tooltip
      title={
        <Box sx={{ p: 0.5 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 12 }}>
            {date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}
          </Typography>
          {holiday && <Typography sx={{ fontSize: 11 }}>🎉 {holiday.name}</Typography>}
          {record ? (
            <>
              <Typography sx={{ fontSize: 11 }}>In {fmtTime(record.checkInTime)} · Out {record.checkOutTime ? fmtTime(record.checkOutTime) : "—"}</Typography>
              <Typography sx={{ fontSize: 11 }}>{hours.toFixed(1)} hours</Typography>
            </>
          ) : weekend ? (
            <Typography sx={{ fontSize: 11 }}>Weekend</Typography>
          ) : isFuture ? (
            <Typography sx={{ fontSize: 11 }}>Upcoming</Typography>
          ) : (
            <Typography sx={{ fontSize: 11 }}>No attendance</Typography>
          )}
        </Box>
      }
    >
      <Box
        onClick={onClick}
        sx={{
          minHeight: { xs: 52, sm: 64, md: 72 },
          borderRadius: 2,
          background: p.bg,
          border: isSelected || isToday ? "2px solid #6C50BF" : `1px solid ${p.border}`,
          cursor: "pointer",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "space-between",
          p: { xs: 0.75, sm: 1 },
          transition: "transform 0.15s, box-shadow 0.15s",
          boxShadow: isSelected ? "0 4px 14px rgba(108,80,191,0.25)" : "none",
          "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 16px rgba(0,0,0,0.08)" },
        }}
      >
        <Typography sx={{ fontSize: { xs: 13, sm: 15 }, fontWeight: 800, color: p.fg, lineHeight: 1 }}>
          {date.getDate()}
        </Typography>
        {record && hours > 0 && (
          <Typography sx={{ fontSize: 10, fontWeight: 700, color: p.fg, opacity: 0.9 }}>
            {hours.toFixed(1)}h
          </Typography>
        )}
        {holiday && !record && (
          <Typography sx={{ fontSize: 12, lineHeight: 1 }}>🎉</Typography>
        )}
        {p.dot && record && (
          <Box sx={{ position: "absolute", top: 6, right: 6, width: 6, height: 6, borderRadius: "50%", bgcolor: p.dot }} />
        )}
        {(late || offsite) && (
          <Stack direction="row" spacing={0.25} sx={{ position: "absolute", bottom: 5, right: 5 }}>
            {late && <Box sx={{ width: 5, height: 5, borderRadius: "50%", bgcolor: "#EF4444" }} />}
            {offsite && <Box sx={{ width: 5, height: 5, borderRadius: "50%", bgcolor: "#F59E0B" }} />}
          </Stack>
        )}
        {isToday && (
          <Box sx={{ position: "absolute", top: 5, left: 5, px: 0.5, py: 0.1, borderRadius: 0.5, bgcolor: "#6C50BF" }}>
            <Typography sx={{ fontSize: 7, fontWeight: 800, color: "#fff", letterSpacing: 0.3 }}>TODAY</Typography>
          </Box>
        )}
      </Box>
    </Tooltip>
  );
}

function MonthLegend() {
  const items = [
    { color: "#6EE7B7", label: "Full day (≥8h)" },
    { color: "#FCD34D", label: "Half day" },
    { color: "#FECACA", label: "Absent" },
    { color: "#E5E7EB", label: "Weekend" },
    { color: "#FDE68A", label: "Holiday" },
  ];
  return (
    <Stack direction="row" spacing={2} mt={2} pt={2} sx={{ borderTop: "1px solid", borderColor: "divider" }} flexWrap="wrap" useFlexGap>
      {items.map((it) => (
        <Stack key={it.label} direction="row" spacing={0.75} alignItems="center">
          <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: it.color }} />
          <Typography sx={{ fontSize: 11, color: "text.secondary" }}>{it.label}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}

function DayDetails({ record, holiday, date, isFuture }) {
  const weekend = date.getDay() === 0 || date.getDay() === 6;
  const hours = record ? hoursOf(record.workingHours) : 0;

  if (isFuture) {
    return <EmptyState icon={<ScheduleOutlinedIcon />} title="Upcoming" subtitle="This day hasn't arrived yet." />;
  }
  if (holiday && !record) {
    return (
      <Stack spacing={1.5} alignItems="center" textAlign="center" py={2}>
        <Typography sx={{ fontSize: 40 }}>🎉</Typography>
        <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{holiday.name}</Typography>
        <Chip label="Holiday" size="small" sx={{ bgcolor: "#FEF3C7", color: "#92400E", fontWeight: 700 }} />
      </Stack>
    );
  }
  if (!record && weekend) {
    return (
      <Stack spacing={1.5} alignItems="center" textAlign="center" py={2}>
        <BeachAccessOutlinedIcon sx={{ fontSize: 48, color: "#5C85FF", opacity: 0.7 }} />
        <Typography sx={{ fontWeight: 700 }}>Weekend</Typography>
        <Typography variant="body2" color="text.secondary">No work expected.</Typography>
      </Stack>
    );
  }
  if (!record) {
    return <EmptyState icon={<CancelOutlinedIcon />} title="No record" subtitle="No check-in for this day." />;
  }

  const ci = new Date(record.checkInTime);
  const ciMin = ci.getHours() * 60 + ci.getMinutes();
  const late = ciMin > SHIFT_START_HOUR * 60 + 15;
  const offsite = record.checkInSource === "outside" || record.checkOutSource === "outside";

  return (
    <Stack spacing={1.25}>
      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
        <Chip
          label={hours >= 8 ? "Full day" : hours >= 4 ? "Half day" : "Short"}
          size="small"
          sx={{
            fontWeight: 700,
            bgcolor: hours >= 8 ? "#EDFAF2" : hours >= 4 ? "#FEF3C7" : "#FEE2E2",
            color: hours >= 8 ? "#065F46" : hours >= 4 ? "#92400E" : "#991B1B",
          }}
        />
        {late && <Chip label="Late" size="small" sx={{ fontWeight: 700, bgcolor: "#FEE2E2", color: "#991B1B" }} />}
        {offsite && <Chip label="Off-site" size="small" icon={<LocationOnOutlinedIcon />} sx={{ fontWeight: 700, bgcolor: "#FEF3C7", color: "#92400E" }} />}
        {holiday && <Chip label={holiday.name} size="small" sx={{ fontWeight: 700, bgcolor: "#FEF3C7", color: "#92400E" }} />}
      </Stack>
      <TimeRow icon={<LoginOutlinedIcon />} color="#39C645" label="Check-in" value={fmtTime(record.checkInTime)} />
      <TimeRow icon={<LogoutOutlinedIcon />} color="#EF4444" label="Check-out" value={record.checkOutTime ? fmtTime(record.checkOutTime) : "Still working"} />
      <TimeRow
        icon={<AvTimerOutlinedIcon />}
        color="#6C50BF"
        label="Hours"
        value={`${Math.floor(hours)}h ${Math.round((hours % 1) * 60)}m`}
        extra={hours > 8 ? `${(hours - 8).toFixed(1)}h overtime` : null}
      />
    </Stack>
  );
}

function TimeRow({ icon, color, label, value, extra }) {
  return (
    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${color}10`, border: `1px solid ${color}30` }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box sx={{ color }}>{icon}</Box>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color, letterSpacing: 0.5 }}>{label}</Typography>
          <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{value}</Typography>
          {extra && <Typography sx={{ fontSize: 11, color: "text.secondary" }}>{extra}</Typography>}
        </Box>
      </Stack>
    </Box>
  );
}
