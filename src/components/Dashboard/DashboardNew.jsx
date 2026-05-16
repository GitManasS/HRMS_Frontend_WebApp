import React, { useEffect, useMemo, useState } from "react";
import {
  Avatar, AvatarGroup, Box, Button, Card, CardContent, Chip, Divider, Grid, LinearProgress,
  Stack, Tab, Tabs, Typography, useTheme,
} from "@mui/material";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import BeachAccessOutlinedIcon from "@mui/icons-material/BeachAccessOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import CakeOutlinedIcon from "@mui/icons-material/CakeOutlined";
import CelebrationOutlinedIcon from "@mui/icons-material/CelebrationOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import { useNavigate } from "react-router-dom";
import { PageHeader, StatCard, SectionCard, EmptyState, StatusChip, Money } from "../ui";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";

const QUICK_ACTIONS = [
  { label: "Check In", icon: <AccessTimeOutlinedIcon />, color: "primary", path: "/AttendancePortal" },
  { label: "Apply Leave", icon: <BeachAccessOutlinedIcon />, color: "pink", path: "/ApplyForLeave" },
  { label: "Claim Expense", icon: <PaymentsOutlinedIcon />, color: "success", path: "/ReimbursementForm" },
  { label: "My Payslip", icon: <PaymentsOutlinedIcon />, color: "info", path: "/payroll/my-payslips" },
  { label: "Directory", icon: <PeopleAltOutlinedIcon />, color: "warning", path: "/directory" },
  { label: "My Goals", icon: <FlagOutlinedIcon />, color: "cyan", path: "/goals" },
];

const QA_COLORS = {
  primary: { bg: "#EDE8FA", text: "#6C50BF" },
  pink:    { bg: "#F4EDFA", text: "#8a3fb5" },
  success: { bg: "#EDFAF2", text: "#1a7f27" },
  info:    { bg: "#EDF3FA", text: "#1e4ea8" },
  warning: { bg: "#FFF4D6", text: "#8a6600" },
  cyan:    { bg: "#E6F6F4", text: "#2fa294" },
};

export default function DashboardNew() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isDark = theme.palette.mode === "dark";

  const [profile, setProfile] = useState(null);
  const [myLeaves, setMyLeaves] = useState([]);
  const [myPayslips, setMyPayslips] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [celebrations, setCelebrations] = useState({ birthdays: [], anniversaries: [] });
  const [attendance, setAttendance] = useState({ present: 0, absent: 0, lopDays: 0, workingDays: 0 });
  const [greeting, setGreeting] = useState("");
  const [tab, setTab] = useState(0);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [me, leaves, slips, ann, cel] = await Promise.allSettled([
          api.get(endpoints.selfService.me).catch(() => ({ data: { data: null } })),
          api.get(endpoints.leave.getLeaveRequest).catch(() => ({ data: [] })),
          api.get(endpoints.payroll.myPayslips).catch(() => ({ data: { data: [] } })),
          api.get(endpoints.announcements.list).catch(() => ({ data: { data: [] } })),
          api.get(endpoints.selfService.calendarEvents).catch(() => ({ data: { data: { birthdays: [], anniversaries: [] } } })),
        ]);
        setProfile(me.value?.data?.data || null);
        setMyLeaves(Array.isArray(leaves.value?.data) ? leaves.value.data : leaves.value?.data?.data || []);
        setMyPayslips(slips.value?.data?.data || []);
        setAnnouncements(ann.value?.data?.data || []);
        setCelebrations(cel.value?.data?.data || { birthdays: [], anniversaries: [] });
      } catch (_) {}
    })();
  }, []);

  const pendingLeaves = myLeaves.filter((l) => l.status === "pending").length;
  const approvedLeavesUsed = myLeaves
    .filter((l) => l.status === "approved")
    .reduce((s, l) => s + (l.totalDays || 1), 0);
  const latestPayslip = myPayslips[0];

  const remainingLeaves = useMemo(() => {
    if (!profile?.remainingLeave) return [];
    const map = { annualLeave: "Annual", sickLeave: "Sick", casualleave: "Casual", Other: "Other" };
    return Object.entries(profile.remainingLeave).map(([k, v]) => ({ key: k, label: map[k] || k, value: v }));
  }, [profile]);

  return (
    <Box p={3}>
      {/* Hero banner */}
      <Card
        sx={{
          mb: 3,
          background: "linear-gradient(135deg, #6C50BF 0%, #8B6BD1 50%, #492ba3 100%)",
          color: "white",
          border: "none",
          borderRadius: 4,
          overflow: "hidden",
          position: "relative",
          "&::before": {
            content: '""',
            position: "absolute",
            top: "-40%",
            right: "-10%",
            width: 400,
            height: 400,
            background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
            borderRadius: "50%",
          },
          "&::after": {
            content: '""',
            position: "absolute",
            bottom: "-30%",
            left: "-5%",
            width: 300,
            height: 300,
            background: "radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)",
            borderRadius: "50%",
          },
        }}
      >
        <CardContent sx={{ p: { xs: 3, md: 4 }, position: "relative", zIndex: 1 }}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={3}>
            <Stack direction="row" spacing={2.5} alignItems="center">
              <Avatar
                src={profile?.profilePicture}
                sx={{
                  width: { xs: 64, md: 72 },
                  height: { xs: 64, md: 72 },
                  bgcolor: "rgba(255,255,255,0.2)",
                  fontSize: { xs: 24, md: 28 },
                  fontWeight: 700,
                  border: "3px solid rgba(255,255,255,0.3)",
                }}
              >
                {(profile?.name || user?.name || "U").slice(0, 1).toUpperCase()}
              </Avatar>
              <Box>
                <Typography sx={{ fontSize: { xs: 14, md: 15 }, opacity: 0.9, fontWeight: 500, mb: 0.5 }}>
                  {greeting}, 👋
                </Typography>
                <Typography sx={{ fontSize: { xs: "1.5rem", md: "2rem" }, fontWeight: 700, lineHeight: 1.1, mb: 0.5 }}>
                  {profile?.name || user?.name || "there"}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  {profile?.designation && <Chip size="small" label={profile.designation} sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white", fontSize: 11, fontWeight: 600 }} />}
                  {profile?.department && <Chip size="small" label={profile.department} sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "white", fontSize: 11 }} />}
                  {profile?.jobLocation && (
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <LocationOnOutlinedIcon sx={{ fontSize: 14, opacity: 0.8 }} />
                      <Typography sx={{ fontSize: 11, opacity: 0.85 }}>{profile.jobLocation}</Typography>
                    </Stack>
                  )}
                </Stack>
              </Box>
            </Stack>
            <Stack spacing={1.5} direction={{ xs: "row", md: "column" }} alignItems={{ xs: "center", md: "flex-end" }}>
              <Chip
                icon={<AccessTimeOutlinedIcon sx={{ color: "white !important", fontSize: 14 }} />}
                label={time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "white", fontWeight: 600, height: 30 }}
              />
              <Typography sx={{ fontSize: 12, opacity: 0.85 }}>
                {time.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
              </Typography>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Stat cards */}
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}>
          <StatCard
            label="Pending Leaves"
            value={pendingLeaves}
            icon={<BeachAccessOutlinedIcon />}
            color="warning"
            helperText={`${approvedLeavesUsed} approved YTD`}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label="Annual Balance"
            value={remainingLeaves.find((r) => r.key === "annualLeave")?.value ?? 0}
            icon={<BeachAccessOutlinedIcon />}
            color="primary"
            helperText="days left"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label="Last Payslip"
            value={latestPayslip ? `₹${Math.round((latestPayslip.netSalary || 0) / 1000)}K` : "—"}
            icon={<PaymentsOutlinedIcon />}
            color="success"
            helperText={latestPayslip?.month || "No payslip yet"}
            onClick={() => navigate("/payroll/my-payslips")}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label="Goals On Track"
            value="—"
            icon={<FlagOutlinedIcon />}
            color="info"
            helperText="Review upcoming"
            onClick={() => navigate("/goals")}
          />
        </Grid>
      </Grid>

      {/* Quick actions */}
      <SectionCard title="Quick Actions" subtitle="Jump straight to common tasks">
        <Grid container spacing={2}>
          {QUICK_ACTIONS.map((q) => {
            const scheme = QA_COLORS[q.color];
            return (
              <Grid item xs={6} sm={4} md={2} key={q.label}>
                <Box
                  onClick={() => navigate(q.path)}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1,
                    p: 2,
                    borderRadius: 3,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    "&:hover": {
                      bgcolor: scheme.bg,
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 3,
                      bgcolor: scheme.bg,
                      color: scheme.text,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {React.cloneElement(q.icon, { sx: { fontSize: 22, color: scheme.text } })}
                  </Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "text.primary", textAlign: "center", lineHeight: 1.3 }}>
                    {q.label}
                  </Typography>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </SectionCard>

      <Grid container spacing={2.5} mt={0.5}>
        {/* Leave Balance */}
        <Grid item xs={12} md={6}>
          <SectionCard
            title="My Leave Balance"
            subtitle="Days remaining across leave types"
            actions={[
              <Button key="apply" variant="contained" size="small" onClick={() => navigate("/ApplyForLeave")}>
                Apply Leave
              </Button>,
            ]}
          >
            {remainingLeaves.length === 0 ? (
              <EmptyState title="No leave data" compact />
            ) : (
              <Stack spacing={2}>
                {remainingLeaves.map((r) => {
                  const total = r.key === "annualLeave" ? 18 : r.key === "sickLeave" ? 10 : r.key === "casualleave" ? 12 : Math.max(r.value || 1, 10);
                  const pct = total ? Math.min(100, (r.value / total) * 100) : 0;
                  return (
                    <Box key={r.key}>
                      <Stack direction="row" justifyContent="space-between" mb={0.75}>
                        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{r.label} Leave</Typography>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "primary.main" }}>
                          {r.value} <Typography component="span" sx={{ fontSize: 11, color: "text.secondary", fontWeight: 500 }}>/ {total}</Typography>
                        </Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={pct}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          bgcolor: isDark ? "rgba(255,255,255,0.08)" : "rgba(108,80,191,0.1)",
                          "& .MuiLinearProgress-bar": {
                            borderRadius: 4,
                            background: pct < 25
                              ? "linear-gradient(90deg, #ff1f35, #ff784a)"
                              : "linear-gradient(90deg, #6C50BF, #8B6BD1)",
                          },
                        }}
                      />
                    </Box>
                  );
                })}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        {/* Announcements */}
        <Grid item xs={12} md={6}>
          <SectionCard
            title="Announcements"
            subtitle={`${announcements.length} active`}
            actions={[
              <Button key="all" size="small" onClick={() => navigate("/announcements")}>
                View all
              </Button>,
            ]}
          >
            {announcements.length === 0 ? (
              <EmptyState title="No announcements" description="You're all caught up" compact icon={<NotificationsNoneOutlinedIcon sx={{ fontSize: 36 }} />} />
            ) : (
              <Stack spacing={1.5} sx={{ maxHeight: 300, overflowY: "auto" }}>
                {announcements.slice(0, 5).map((a) => (
                  <Box
                    key={a._id}
                    sx={{
                      p: 1.5,
                      bgcolor: isDark ? "rgba(255,255,255,0.02)" : "#FFFFFF",
                      borderRadius: 2,
                      border: "1px solid",
                      borderColor: "divider",
                      borderLeftWidth: 4,
                      borderLeftColor: a.priority === "urgent" ? "error.main" : a.priority === "high" ? "warning.main" : "primary.main",
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 0.25 }} noWrap>
                          {a.title}
                        </Typography>
                        <Typography sx={{ fontSize: 11.5, color: "text.secondary", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {a.body}
                        </Typography>
                      </Box>
                      <Chip size="small" label={a.category || "general"} variant="outlined" sx={{ fontSize: 10, height: 20 }} />
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        {/* My Leaves recent */}
        <Grid item xs={12} md={6}>
          <SectionCard
            title="My Recent Leaves"
            subtitle={`${myLeaves.length} total requests`}
            actions={[
              <Button key="all" size="small" onClick={() => navigate("/leave/my")}>
                View all
              </Button>,
            ]}
          >
            {myLeaves.length === 0 ? (
              <EmptyState title="No leave requests yet" description="Apply for leave when you need time off" compact />
            ) : (
              <Stack spacing={1.5}>
                {myLeaves.slice(0, 5).map((l) => (
                  <Stack
                    key={l._id}
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    sx={{
                      p: 1.5,
                      bgcolor: isDark ? "rgba(255,255,255,0.02)" : "#FFFFFF",
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 2,
                    }}
                  >
                    <Box sx={{ width: 4, alignSelf: "stretch", bgcolor: l.status === "approved" ? "success.main" : l.status === "rejected" ? "error.main" : "warning.main", borderRadius: 1 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                        {l.leaveType} · {l.totalDays || 1} day{l.totalDays > 1 ? "s" : ""}
                      </Typography>
                      <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                        {new Date(l.startDate).toLocaleDateString()} → {new Date(l.endDate).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <StatusChip status={l.status} />
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid>

        {/* Celebrations */}
        <Grid item xs={12} md={6}>
          <SectionCard
            title="Celebrations"
            subtitle="Birthdays & anniversaries this month"
          >
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, minHeight: 36, "& .MuiTab-root": { minHeight: 36, py: 0.5 } }}>
              <Tab label={<Stack direction="row" spacing={0.75} alignItems="center"><CakeOutlinedIcon sx={{ fontSize: 16 }} />Birthdays ({celebrations.birthdays?.length || 0})</Stack>} />
              <Tab label={<Stack direction="row" spacing={0.75} alignItems="center"><CelebrationOutlinedIcon sx={{ fontSize: 16 }} />Anniversaries ({celebrations.anniversaries?.length || 0})</Stack>} />
            </Tabs>
            {(() => {
              const list = tab === 0 ? celebrations.birthdays : celebrations.anniversaries;
              if (!list?.length) {
                return <EmptyState title={tab === 0 ? "No birthdays in next 30 days" : "No anniversaries in next 30 days"} compact />;
              }
              return (
                <Stack spacing={1.25} sx={{ maxHeight: 240, overflowY: "auto" }}>
                  {list.slice(0, 6).map((p) => (
                    <Stack key={p.employeeid} direction="row" spacing={1.5} alignItems="center">
                      <Avatar src={p.profilePicture} sx={{ bgcolor: tab === 0 ? "#F4EDFA" : "#EDFAF2", color: tab === 0 ? "#8a3fb5" : "#1a7f27", width: 36, height: 36, fontSize: 13, fontWeight: 700 }}>
                        {(p.name || "U").slice(0, 1).toUpperCase()}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: 13, fontWeight: 600 }} noWrap>{p.name}</Typography>
                        <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                          {new Date(p.occursOn).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                          {tab === 1 && p.years && ` · ${p.years} year${p.years > 1 ? "s" : ""}`}
                        </Typography>
                      </Box>
                      <Chip size="small" label={tab === 0 ? "🎂" : "🎉"} sx={{ height: 22, fontSize: 12, bgcolor: "transparent", border: "none" }} />
                    </Stack>
                  ))}
                </Stack>
              );
            })()}
          </SectionCard>
        </Grid>
      </Grid>
    </Box>
  );
}
