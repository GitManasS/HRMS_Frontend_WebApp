import React, { useEffect, useState } from "react";
import {
  Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, LinearProgress, Stack, TextField, Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import LoginOutlinedIcon from "@mui/icons-material/LoginOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import BeachAccessOutlinedIcon from "@mui/icons-material/BeachAccessOutlined";
import EditCalendarOutlinedIcon from "@mui/icons-material/EditCalendarOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import NightsStayOutlinedIcon from "@mui/icons-material/NightsStayOutlined";
import api from "../../api/client";
import { PageHeader } from "../ui";
import { useAuth } from "../../context/AuthContext";
import AttendanceMonthCalendar, { hoursOf } from "./AttendanceMonthCalendar";
import UpcomingHolidaysStrip from "../Holidays/UpcomingHolidaysStrip";

/* ---------------- helpers ---------------- */

function fmtTime(date, opts = { hour: "2-digit", minute: "2-digit", hour12: true }) {
  if (!date) return "\u2014";
  return new Date(date).toLocaleTimeString("en-IN", opts);
}
function fmtClockHMS(date) {
  return new Date(date).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}
function fmtDurHMS(ms) {
  if (!ms || ms < 0) return "00:00:00";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
function fmtDurHM(ms) {
  if (!ms || ms < 0) return "0h 0m";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `${h}h ${m}m`;
}

function greet(hour) {
  if (hour < 5) return { text: "Good night", icon: <NightsStayOutlinedIcon /> };
  if (hour < 12) return { text: "Good morning", icon: <WbSunnyOutlinedIcon /> };
  if (hour < 17) return { text: "Good afternoon", icon: <WbSunnyOutlinedIcon /> };
  if (hour < 21) return { text: "Good evening", icon: <WbSunnyOutlinedIcon /> };
  return { text: "Working late", icon: <NightsStayOutlinedIcon /> };
}

/* ---------------- main ---------------- */

const SHIFT_START_HOUR = 9.5;     // 09:30 default
const SHIFT_END_HOUR = 18;        // 18:00
const SHIFT_HOURS = SHIFT_END_HOUR - SHIFT_START_HOUR; // 8.5 (with 30m break) => work 8

export default function AttendancePortalNew() {
  const nav = useNavigate();
  const { user } = useAuth();

  const [now, setNow] = useState(new Date());
  const [todayRecord, setTodayRecord] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [canCheckinOffice, setCanCheckinOffice] = useState(true);
  const [reasonOpen, setReasonOpen] = useState(null);
  const [reason, setReason] = useState("");
  const [location, setLocation] = useState("");
  const [holidays, setHolidays] = useState([]);
  const [viewDate, setViewDate] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ipRes, recsRes, holRes] = await Promise.all([
        api.get("/api/attendance/can-checkin-from-office").catch(() => ({ data: { canCheckin: true } })),
        api.get("/api/attendance/attendancerecords").catch(() => ({ data: [] })),
        api.get("/api/holidays").catch(() => ({ data: [] })),
      ]);
      const canOffice = ipRes.data?.canCheckin ?? ipRes.data?.allowed ?? true;
      setCanCheckinOffice(canOffice);
      const list = Array.isArray(recsRes.data) ? recsRes.data : recsRes.data?.data || [];
      setRecords(list);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todays = list.find((r) => {
        const d = new Date(r.checkInTime || r.createdAt);
        return d >= today;
      });
      setTodayRecord(todays || null);
      const holList = Array.isArray(holRes.data) ? holRes.data : holRes.data?.data || [];
      setHolidays(holList);
    } catch (err) {
      toast.error("Could not load attendance");
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const doCheckin = async (reasonText, locationText) => {
    setActionLoading(true);
    try {
      const body = !canCheckinOffice
        ? { checkInSource: "outside", checkInReason: reasonText, checkInLocation: locationText }
        : {};
      await api.post("/api/attendance/checkin", body);
      toast.success("Checked in");
      setReasonOpen(null); setReason(""); setLocation("");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Check-in failed");
    } finally { setActionLoading(false); }
  };

  const doCheckout = async (reasonText, locationText) => {
    setActionLoading(true);
    try {
      const body = !canCheckinOffice
        ? { checkOutSource: "outside", checkOutReason: reasonText, checkOutLocation: locationText }
        : {};
      await api.post("/api/attendance/checkout", body);
      toast.success("Checked out");
      setReasonOpen(null); setReason(""); setLocation("");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Check-out failed");
    } finally { setActionLoading(false); }
  };

  const handleAction = (kind) => {
    if (!canCheckinOffice) {
      setReasonOpen(kind);
      return;
    }
    if (kind === "checkin") doCheckin();
    else doCheckout();
  };

  const isCheckedIn = !!(todayRecord && todayRecord.checkInTime && !todayRecord.checkOutTime);
  const isDone = !!(todayRecord && todayRecord.checkOutTime);
  const workingMs = isCheckedIn && todayRecord?.checkInTime
    ? now - new Date(todayRecord.checkInTime)
    : todayRecord?.checkInTime && todayRecord?.checkOutTime
      ? new Date(todayRecord.checkOutTime) - new Date(todayRecord.checkInTime)
      : 0;

  const exportCsv = () => {
    const headers = ["Date", "Check In", "Check Out", "Hours", "Status"];
    const rows = [...records]
      .sort((a, b) => new Date(b.checkInTime || b.createdAt) - new Date(a.checkInTime || a.createdAt))
      .map((r) => {
        const d = new Date(r.checkInTime || r.createdAt);
        const h = hoursOf(r.workingHours);
        return [
          d.toLocaleDateString("en-IN"),
          r.checkInTime ? fmtTime(r.checkInTime) : "",
          r.checkOutTime ? fmtTime(r.checkOutTime) : "",
          h.toFixed(2),
          h >= 8 ? "Present" : h >= 4 ? "Half-day" : h > 0 ? "Short" : "Absent",
        ];
      });
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `attendance-${now.toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success("CSV downloaded");
  };

  // Shift progress (0-1)
  const nowHour = now.getHours() + now.getMinutes() / 60;
  const shiftProgress = Math.min(Math.max((nowHour - SHIFT_START_HOUR) / SHIFT_HOURS, 0), 1);

  const greeting = greet(now.getHours()).text;
  const firstName = (user?.name || "there").split(" ")[0];

  return (
    <Box p={3}>
      <PageHeader
        title="Attendance"
        subtitle="Monthly calendar and today's check-in"
        icon={<AccessTimeOutlinedIcon />}
        actions={[
          <Button key="req" variant="outlined" startIcon={<EditCalendarOutlinedIcon />} onClick={() => nav("/AttendanceRegularization")}>
            Request correction
          </Button>,
          <Button key="csv" variant="outlined" startIcon={<DownloadOutlinedIcon />} onClick={exportCsv}>
            Export
          </Button>,
        ]}
      />

      {/* Compact today strip */}
      <Box
        sx={{
          mb: 2.5, p: { xs: 2, md: 2.5 }, borderRadius: 3,
          background: "linear-gradient(135deg, #1e1b3b 0%, #2c2556 100%)",
          color: "#fff", border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <StatusPill
                label={isCheckedIn ? "LIVE" : isDone ? "DONE" : "READY"}
                color={isCheckedIn ? "#39C645" : isDone ? "#5C85FF" : "#F9BC06"}
                pulse={isCheckedIn}
              />
              <Box>
                <Typography sx={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", opacity: 0.65, letterSpacing: 1 }}>
                  {isCheckedIn ? "Working" : isDone ? "Completed" : greeting}
                </Typography>
                <Typography sx={{ fontSize: { xs: 28, md: 34 }, fontWeight: 800, fontFeatureSettings: '"tnum"', lineHeight: 1 }}>
                  {isCheckedIn || isDone ? fmtDurHMS(workingMs) : fmtClockHMS(now)}
                </Typography>
              </Box>
            </Stack>
            <Typography sx={{ fontSize: 12, opacity: 0.75, mt: 0.75 }}>
              {isCheckedIn
                ? `In at ${fmtTime(todayRecord.checkInTime)} Â· ${firstName}, you're on the clock`
                : isDone
                  ? `${fmtTime(todayRecord.checkInTime)} \u2192 ${fmtTime(todayRecord.checkOutTime)}`
                  : `${now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}`}
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ height: 6, borderRadius: 3, bgcolor: "rgba(255,255,255,0.12)", overflow: "hidden", mb: 1 }}>
              <Box sx={{
                width: `${shiftProgress * 100}%`, height: "100%",
                background: isCheckedIn ? "linear-gradient(90deg,#39C645,#8CE99A)" : "linear-gradient(90deg,#A684E8,#E4D7FC)",
                transition: "width 0.8s ease",
              }} />
            </Box>
            <Stack direction="row" spacing={2}>
              <MiniLabel label="In" value={todayRecord?.checkInTime ? fmtTime(todayRecord.checkInTime) : "\u2014"} />
              <MiniLabel label="Out" value={todayRecord?.checkOutTime ? fmtTime(todayRecord.checkOutTime) : "\u2014"} />
              <MiniLabel label="Today" value={fmtDurHM(workingMs)} highlight={isCheckedIn} />
            </Stack>
          </Grid>
          <Grid item xs={12} md={3}>
            <Stack direction={{ xs: "row", md: "column" }} spacing={1} alignItems={{ xs: "center", md: "stretch" }}>
              {isDone ? (
                <Chip icon={<CheckCircleOutlineIcon />} label="Day complete" sx={{ bgcolor: "rgba(92,133,255,0.2)", color: "#B4D0FF", fontWeight: 700 }} />
              ) : (
                <Box
                  component="button"
                  disabled={actionLoading}
                  onClick={() => handleAction(isCheckedIn ? "checkout" : "checkin")}
                  sx={{
                    cursor: actionLoading ? "wait" : "pointer", border: "none", py: 1.25, px: 2, borderRadius: 2,
                    bgcolor: isCheckedIn ? "#39C645" : "#fff", color: isCheckedIn ? "#fff" : "#27234b",
                    fontWeight: 800, fontSize: 14, fontFamily: "inherit",
                    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 1,
                    "&:disabled": { opacity: 0.6 },
                  }}
                >
                  {actionLoading ? <CircularProgress size={18} color="inherit" /> : isCheckedIn ? <><LogoutOutlinedIcon fontSize="small" /> Check out</> : <><LoginOutlinedIcon fontSize="small" /> Check in</>}
                </Box>
              )}
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {isCheckedIn && (
                  <Button size="small" variant="outlined" sx={{ color: "#FFD580", borderColor: "rgba(249,188,6,0.4)", fontSize: 11 }}
                    onClick={async () => {
                      try {
                        const hasOpen = (todayRecord?.additionalPunches || []).find((p) => !p.punchOutAt);
                        if (hasOpen) { await api.post("/api/attendance/punch-out"); toast.success("Break ended"); }
                        else { await api.post("/api/attendance/punch-in", { type: "break", label: "Break" }); toast.success("Break started"); }
                        loadData();
                      } catch (err) { toast.error(err.response?.data?.msg || "Action failed"); }
                    }}>
                    {(todayRecord?.additionalPunches || []).find((p) => !p.punchOutAt) ? "End break" : "Break"}
                  </Button>
                )}
                {!isCheckedIn && !isDone && (
                  <Button size="small" variant="outlined" sx={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)", fontSize: 11 }}
                    onClick={async () => {
                      try { await api.post("/api/attendance/wfh", { reason: "Work from home" }); toast.success("Marked WFH"); loadData(); }
                      catch (err) { toast.error(err.response?.data?.msg || "Action failed"); }
                    }}>
                    WFH
                  </Button>
                )}
                {!canCheckinOffice && (
                  <Chip size="small" icon={<LocationOnOutlinedIcon />} label="Off-site" sx={{ bgcolor: "rgba(249,188,6,0.15)", color: "#FFD580", fontSize: 10 }} />
                )}
              </Stack>
            </Stack>
          </Grid>
        </Grid>
        <UpcomingHolidaysStrip holidays={holidays} onViewAll={() => nav("/holidays")} />
      </Box>

      {loading ? (
        <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />
      ) : (
        <AttendanceMonthCalendar
          records={records}
          holidays={holidays}
          viewDate={viewDate}
          onViewDateChange={setViewDate}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          today={now}
        />
      )}

      <Stack direction="row" spacing={1} mt={2} flexWrap="wrap" useFlexGap>
        <Button size="small" variant="outlined" startIcon={<CalendarMonthOutlinedIcon />} onClick={() => nav("/holidays")}>Company holidays</Button>
        <Button size="small" variant="outlined" startIcon={<ReceiptLongOutlinedIcon />} onClick={() => nav("/submit-reimbursement")}>Submit reimbursement</Button>
        <Button size="small" variant="outlined" startIcon={<ReceiptLongOutlinedIcon />} onClick={() => nav("/my-reimbursements")}>My reimbursements</Button>
        <Button size="small" variant="outlined" startIcon={<BeachAccessOutlinedIcon />} onClick={() => nav("/ApplyForLeave")}>Apply leave</Button>
        <Button size="small" variant="outlined" startIcon={<AccessTimeOutlinedIcon />} onClick={() => nav("/overtime")}>Log overtime</Button>
        <Button size="small" variant="outlined" startIcon={<CalendarMonthOutlinedIcon />} onClick={() => nav("/GetMyAttendance")}>Detailed report</Button>
      </Stack>

      {/* Reason dialog for off-site */}
      <Dialog open={!!reasonOpen} onClose={() => setReasonOpen(null)} fullWidth maxWidth="sm">
        <DialogTitle>
          <Stack direction="row" spacing={1} alignItems="center">
            <LocationOnOutlinedIcon color="warning" />
            {reasonOpen === "checkin" ? "Off-site Check In" : "Off-site Check Out"}
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              You're not on the office network. Provide a reason so your manager can approve this entry.
            </Typography>
            <TextField fullWidth label="Reason *" value={reason} onChange={(e) => setReason(e.target.value)} multiline rows={2} placeholder="Client meeting, work from home, etc." />
            <TextField fullWidth label="Location" value={location} onChange={(e) => setLocation(e.target.value)} helperText="City, address, or client site (optional)" />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReasonOpen(null)}>Cancel</Button>
          <Button
            variant="contained" disabled={!reason || actionLoading}
            onClick={() => (reasonOpen === "checkin" ? doCheckin(reason, location) : doCheckout(reason, location))}
          >
            {reasonOpen === "checkin" ? "Check In" : "Check Out"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

/* ---------------- mini components ---------------- */

function StatusPill({ label, color, pulse }) {
  return (
    <Stack
      direction="row" alignItems="center" spacing={0.75}
      sx={{
        px: 1.25, py: 0.5, borderRadius: 10,
        bgcolor: `${color}25`, border: `1px solid ${color}50`,
      }}
    >
      <Box sx={{ position: "relative", width: 8, height: 8 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: color }} />
        {pulse && (
          <Box
            sx={{
              position: "absolute", inset: 0, borderRadius: "50%", bgcolor: color,
              animation: "pulseRing 1.6s ease-out infinite",
              "@keyframes pulseRing": {
                "0%": { transform: "scale(1)", opacity: 0.6 },
                "70%": { transform: "scale(2.2)", opacity: 0 },
                "100%": { opacity: 0 },
              },
            }}
          />
        )}
      </Box>
      <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, color }}>
        {label}
      </Typography>
    </Stack>
  );
}

function MiniLabel({ label, value, highlight }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", opacity: 0.55, letterSpacing: 0.8 }}>{label}</Typography>
      <Typography sx={{ fontSize: 14, fontWeight: 700, color: highlight ? "#8CE99A" : "#fff", fontFeatureSettings: '"tnum"' }}>{value}</Typography>
    </Box>
  );
}
