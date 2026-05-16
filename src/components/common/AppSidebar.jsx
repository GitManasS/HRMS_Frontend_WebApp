import React, { useEffect, useState } from "react";
import { Avatar, Badge, Box, Chip, Collapse, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Stack, Tooltip, Typography, useTheme } from "@mui/material";
import { NavLink, useLocation } from "react-router-dom";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import BeachAccessOutlinedIcon from "@mui/icons-material/BeachAccessOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import AssignmentIndOutlinedIcon from "@mui/icons-material/AssignmentIndOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import GroupAddOutlinedIcon from "@mui/icons-material/GroupAddOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import NoteAltOutlinedIcon from "@mui/icons-material/NoteAltOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import FlightTakeoffOutlinedIcon from "@mui/icons-material/FlightTakeoffOutlined";
import PollOutlinedIcon from "@mui/icons-material/PollOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import AutoModeOutlinedIcon from "@mui/icons-material/AutoModeOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import HubOutlinedIcon from "@mui/icons-material/HubOutlined";
import HandshakeOutlinedIcon from "@mui/icons-material/HandshakeOutlined";
import { useAuth } from "../../context/AuthContext";

const SIDEBAR_WIDTH = 260;
const SIDEBAR_WIDTH_COLLAPSED = 76;

const NAV = [
  { label: "Dashboard", icon: DashboardOutlinedIcon, path: "/EmployeeDashboard" },
  {
    group: "MY WORK",
    items: [
      { label: "Attendance", icon: AccessTimeOutlinedIcon, path: "/AttendancePortal" },
      { label: "Attendance report", icon: FactCheckOutlinedIcon, path: "/GetMyAttendance" },
      { label: "Apply Leave", icon: BeachAccessOutlinedIcon, path: "/ApplyForLeave" },
      { label: "My Leaves", icon: NoteAltOutlinedIcon, path: "/leave/my" },
      { label: "Leave Balance", icon: InsightsOutlinedIcon, path: "/leave/balance" },
      { label: "Encashment + Comp-off", icon: BeachAccessOutlinedIcon, path: "/leave/advanced" },
      { label: "Overtime", icon: AccessTimeOutlinedIcon, path: "/overtime" },
      { label: "Timesheet", icon: NoteAltOutlinedIcon, path: "/timesheet" },
      { label: "Submit Reimbursement", icon: ReceiptLongOutlinedIcon, path: "/submit-reimbursement" },
      { label: "My Reimbursements", icon: ReceiptLongOutlinedIcon, path: "/my-reimbursements" },
      { label: "Travel", icon: FlightTakeoffOutlinedIcon, path: "/travel" },
      { label: "My Payslips", icon: PaymentsOutlinedIcon, path: "/payroll/my-payslips" },
      { label: "My Goals", icon: FlagOutlinedIcon, path: "/goals" },
      { label: "My Profile", icon: AssignmentIndOutlinedIcon, path: "/me" },
      { label: "My Documents", icon: FactCheckOutlinedIcon, path: "/my-documents" },
      { label: "My Letters", icon: NoteAltOutlinedIcon, path: "/letters" },
      { label: "IT Declaration", icon: PaymentsOutlinedIcon, path: "/payroll/declaration" },
      { label: "Flex Benefits", icon: PaymentsOutlinedIcon, path: "/payroll/fbp" },
    ],
  },
  {
    group: "DISCOVER",
    items: [
      { label: "Team Directory", icon: PeopleAltOutlinedIcon, path: "/directory" },
      { label: "Org Chart", icon: AccountTreeOutlinedIcon, path: "/org-chart" },
      { label: "Announcements", icon: CampaignOutlinedIcon, path: "/announcements" },
      { label: "Company Holidays", icon: CalendarMonthOutlinedIcon, path: "/holidays" },
      { label: "Policies", icon: GavelOutlinedIcon, path: "/policies" },
      { label: "Kudos Wall", icon: EmojiEventsOutlinedIcon, path: "/kudos" },
      { label: "Surveys", icon: PollOutlinedIcon, path: "/surveys" },
      { label: "Learning", icon: SchoolOutlinedIcon, path: "/training" },
    ],
  },
  {
    group: "PROJECTS",
    items: [
      { label: "All Projects", icon: AccountTreeOutlinedIcon, path: "/projects" },
      { label: "Teams", icon: PeopleAltOutlinedIcon, path: "/projects/teams" },
    ],
  },
  {
    group: "TEAM MANAGEMENT",
    roles: ["admin", "hr", "manager"],
    items: [
      { label: "Leave Approvals", icon: BeachAccessOutlinedIcon, path: "/leave/approvals" },
      { label: "Attendance Approvals", icon: FactCheckOutlinedIcon, path: "/ManagerAttendanceApprovals" },
      { label: "Overtime Approvals", icon: AccessTimeOutlinedIcon, path: "/overtime/approvals" },
      { label: "Travel Approvals", icon: FlightTakeoffOutlinedIcon, path: "/travel/approvals" },
      { label: "Timesheet Access", icon: NoteAltOutlinedIcon, path: "/timesheetacess" },
      { label: "Check-ins / 1:1", icon: HandshakeOutlinedIcon, path: "/check-ins" },
      { label: "Manager Feedback", icon: AssessmentOutlinedIcon, path: "/ManagerFeedbackForm" },
      { label: "Self Assessment", icon: AssessmentOutlinedIcon, path: "/SelfAssessmentForm" },
      { label: "My Reviews", icon: AssessmentOutlinedIcon, path: "/my-reviews" },
      { label: "Recruitment Approvals", icon: WorkOutlineIcon, path: "/approvals/recruitment" },
    ],
  },
  {
    group: "PEOPLE",
    roles: ["admin", "hr", "manager"],
    items: [
      { label: "Employees", icon: PeopleAltOutlinedIcon, path: "/employees", roles: ["admin", "hr"] },
      { label: "Add Employee", icon: GroupAddOutlinedIcon, path: "/create-employee", roles: ["admin", "hr"] },
      { label: "Archived", icon: PeopleAltOutlinedIcon, path: "/ArchivedEmployeeList", roles: ["admin", "hr"] },
      { label: "Onboarding", icon: AssignmentIndOutlinedIcon, path: "/onboarding" },
      { label: "Offboarding", icon: LogoutOutlinedIcon, path: "/offboarding" },
    ],
  },
  {
    group: "PAYROLL & FINANCE",
    roles: ["admin", "hr"],
    items: [
      { label: "Run Payroll", icon: PaymentsOutlinedIcon, path: "/payroll/run" },
      { label: "Batch Payroll", icon: PaymentsOutlinedIcon, path: "/payroll/batch" },
      { label: "Loans", icon: PaymentsOutlinedIcon, path: "/payroll/loans" },
      { label: "Salary Revisions", icon: PaymentsOutlinedIcon, path: "/payroll/revisions" },
      { label: "Statutory", icon: GavelOutlinedIcon, path: "/payroll/statutory", badge: "PRO" },
      { label: "Payroll Config", icon: SettingsOutlinedIcon, path: "/payroll/config" },
      { label: "All Reimbursements", icon: ReceiptLongOutlinedIcon, path: "/reimbursements" },
      { label: "Expense Dashboard", icon: AssessmentOutlinedIcon, path: "/ExpenseDashboard" },
    ],
  },
  {
    group: "PERFORMANCE",
    roles: ["admin", "hr"],
    items: [
      { label: "Review Cycles", icon: AssessmentOutlinedIcon, path: "/review-cycles" },
      { label: "9-Box Grid", icon: InsightsOutlinedIcon, path: "/nine-box" },
      { label: "PIPs", icon: FlagOutlinedIcon, path: "/pips" },
    ],
  },
  {
    group: "RECRUITMENT",
    items: [
      { label: "Jobs", icon: WorkOutlineIcon, path: "/recruitment/jobs" },
      { label: "Referrals", icon: PeopleAltOutlinedIcon, path: "/referrals" },
      { label: "Talent Pool", icon: PeopleAltOutlinedIcon, path: "/recruitment/talent-pool", roles: ["admin", "hr"] },
      { label: "Analytics", icon: InsightsOutlinedIcon, path: "/recruitment/analytics", roles: ["admin", "hr"] },
    ],
  },
  {
    group: "HR SETUP",
    roles: ["admin", "hr"],
    items: [
      { label: "Manage Holidays", icon: CalendarMonthOutlinedIcon, path: "/holidays" },
      { label: "Add Holiday", icon: CalendarMonthOutlinedIcon, path: "/HolidayForm" },
      { label: "Calendar View", icon: CalendarMonthOutlinedIcon, path: "/CalendarView" },
      { label: "Team Calendar", icon: CalendarMonthOutlinedIcon, path: "/attendance/team-calendar" },
      { label: "Leave Types", icon: BeachAccessOutlinedIcon, path: "/leave/types" },
      { label: "Shifts", icon: AccessTimeOutlinedIcon, path: "/attendance/shifts" },
      { label: "Geo-fences", icon: FactCheckOutlinedIcon, path: "/attendance/geo-fences" },
      { label: "Inventory", icon: Inventory2OutlinedIcon, path: "/InventoryList" },
    ],
  },
  {
    group: "COMMUNICATION",
    items: [
      { label: "Messages", icon: ChatBubbleOutlineIcon, path: "/MyMessages" },
      { label: "Out of Office", icon: ChatBubbleOutlineIcon, path: "/messages/out-of-office" },
      { label: "Chat", icon: ChatBubbleOutlineIcon, path: "/chatboard" },
      { label: "Help Desk", icon: SupportAgentOutlinedIcon, path: "/helpdesk" },
      { label: "Knowledge Base", icon: HubOutlinedIcon, path: "/kb" },
    ],
  },
  {
    group: "ANALYTICS & ADMIN",
    roles: ["admin", "hr", "manager"],
    items: [
      { label: "Reports", icon: AssessmentOutlinedIcon, path: "/reports" },
      { label: "Custom Reports", icon: AssessmentOutlinedIcon, path: "/reports/builder" },
      { label: "Scheduled Reports", icon: AssessmentOutlinedIcon, path: "/reports/scheduled", roles: ["admin", "hr"] },
      { label: "Helpdesk Admin", icon: SupportAgentOutlinedIcon, path: "/helpdesk/admin", roles: ["admin", "hr"] },
      { label: "DEI Insights", icon: InsightsOutlinedIcon, path: "/reports/dei" },
      { label: "Attrition Risk", icon: InsightsOutlinedIcon, path: "/reports/attrition-risk", badge: "AI" },
      { label: "Workflows", icon: AutoModeOutlinedIcon, path: "/workflows", roles: ["admin", "hr"] },
      { label: "Integrations", icon: HubOutlinedIcon, path: "/integrations", roles: ["admin", "hr"] },
      { label: "API Keys", icon: SecurityOutlinedIcon, path: "/integrations/api-keys", roles: ["admin"] },
      { label: "Audit Log", icon: SecurityOutlinedIcon, path: "/security/audit-log", roles: ["admin", "hr"] },
    ],
  },
  {
    group: "ACCOUNT",
    items: [
      { label: "Two-Factor Auth", icon: SecurityOutlinedIcon, path: "/security/2fa" },
      { label: "Active Sessions", icon: SecurityOutlinedIcon, path: "/security/sessions" },
      { label: "Notifications", icon: SecurityOutlinedIcon, path: "/settings/notifications" },
    ],
  },
];

export default function AppSidebar({ open = true, onToggle, mobile = false }) {
  const theme = useTheme();
  const location = useLocation();
  const { user, hasRole } = useAuth();
  const [openGroup, setOpenGroup] = useState(null);

  const isDark = theme.palette.mode === "dark";
  const width = open ? SIDEBAR_WIDTH : SIDEBAR_WIDTH_COLLAPSED;
  const role = (user?.role || "").toLowerCase();

  const visibleFor = (roles) =>
    !roles || roles.length === 0 || hasRole(...roles) || role === "admin" || role === "hr";

  // Auto-open the group containing the current route; preserve manual toggles otherwise
  useEffect(() => {
    const path = location.pathname;
    const match = NAV.find((g) =>
      Array.isArray(g.items) && g.items.some((i) => i.path && (path === i.path || path.startsWith(i.path + "/")))
    );
    if (match) setOpenGroup(match.group);
  }, [location.pathname]);

  // Accordion-style: opening one group closes any other
  const toggleGroup = (g) => setOpenGroup((curr) => (curr === g ? null : g));

  const renderItem = (item) => {
    if (item.roles && !visibleFor(item.roles)) return null;
    const Icon = item.icon;
    const active = location.pathname === item.path || location.pathname.startsWith(item.path + "/");
    const content = (
      <ListItemButton
        component={NavLink}
        to={item.path}
        selected={active}
        sx={{
          mx: 1,
          my: 0.25,
          borderRadius: 2,
          minHeight: 42,
          px: open ? 1.5 : 1,
          justifyContent: open ? "flex-start" : "center",
          "&:hover": {
            bgcolor: isDark ? "rgba(255,255,255,0.04)" : "rgba(108,80,191,0.06)",
          },
        }}
      >
        <ListItemIcon
          sx={{
            minWidth: open ? 36 : "auto",
            color: active ? "primary.main" : "text.secondary",
            justifyContent: "center",
          }}
        >
          <Icon sx={{ fontSize: 20 }} />
        </ListItemIcon>
        {open && (
          <>
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{ fontSize: 13.5, fontWeight: active ? 600 : 500 }}
            />
            {item.badge && (
              <Chip
                size="small"
                label={item.badge}
                sx={{
                  height: 18,
                  fontSize: 9,
                  fontWeight: 700,
                  bgcolor: item.badge === "PRO" ? "#FFF4D6" : item.badge === "AI" ? "#F4EDFA" : "#EDF3FA",
                  color: item.badge === "PRO" ? "#8a6600" : item.badge === "AI" ? "#6C50BF" : "#1e4ea8",
                  "& .MuiChip-label": { px: 0.75 },
                }}
              />
            )}
          </>
        )}
      </ListItemButton>
    );
    if (!open) {
      return (
        <Tooltip title={item.label} placement="right" key={item.path} arrow>
          <Box>{content}</Box>
        </Tooltip>
      );
    }
    return <Box key={item.path}>{content}</Box>;
  };

  const renderGroup = (group, idx) => {
    if (group.roles && !visibleFor(group.roles)) return null;
    const visibleItems = (group.items || []).filter((i) => !i.roles || visibleFor(i.roles));
    if (visibleItems.length === 0) return null;
    const isExp = openGroup === group.group;
    return (
      <Box key={group.group || idx} sx={{ mb: 0.5 }}>
        {open && (
          <Box
            onClick={() => toggleGroup(group.group)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              px: 2,
              py: 0.75,
              "&:hover .group-label": { color: "primary.main" },
            }}
          >
            <Typography
              className="group-label"
              sx={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "text.disabled",
                transition: "color 0.2s",
              }}
            >
              {group.group}
            </Typography>
            {isExp ? <ExpandLessIcon sx={{ fontSize: 16, color: "text.disabled" }} /> : <ExpandMoreIcon sx={{ fontSize: 16, color: "text.disabled" }} />}
          </Box>
        )}
        <Collapse in={open ? isExp : true} timeout="auto" unmountOnExit={open}>
          {visibleItems.map(renderItem)}
        </Collapse>
      </Box>
    );
  };

  const drawerContent = (
    <Box
      sx={{
        width,
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        transition: theme.transitions.create("width"),
        overflow: "hidden",
        bgcolor: "background.default",
      }}
    >
      {/* Brand */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent={open ? "space-between" : "center"}
        sx={{
          px: open ? 2.5 : 0,
          py: 2,
          minHeight: 64,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        {open ? (
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                background: "linear-gradient(135deg, #6C50BF 0%, #492ba3 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: 800,
                fontSize: 16,
              }}
            >
              IU
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 18, lineHeight: 1, color: "text.primary" }}>
                InfyU
              </Typography>
              <Typography sx={{ fontSize: 10, color: "text.secondary", fontWeight: 500, letterSpacing: "0.05em" }}>
                HRMS PORTAL
              </Typography>
            </Box>
          </Stack>
        ) : (
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              background: "linear-gradient(135deg, #6C50BF 0%, #492ba3 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: 800,
              fontSize: 16,
            }}
          >
            IU
          </Box>
        )}
        {!mobile && open && (
          <IconButton size="small" onClick={onToggle} sx={{ color: "text.secondary" }}>
            <ChevronRightIcon sx={{ transform: "rotate(180deg)" }} />
          </IconButton>
        )}
      </Stack>

      {/* Nav */}
      <Box sx={{ flex: 1, overflowY: "auto", overflowX: "hidden", py: 1 }}>
        <List dense disablePadding>
          {NAV.map((n, idx) => (n.group ? renderGroup(n, idx) : renderItem(n)))}
        </List>
      </Box>

      {/* User footer */}
      <Divider />
      {user && (
        <Stack
          direction="row"
          spacing={1.25}
          alignItems="center"
          sx={{
            px: open ? 2 : 0,
            py: 1.5,
            justifyContent: open ? "flex-start" : "center",
            bgcolor: "background.paper",
          }}
        >
          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            badgeContent={
              <Box sx={{ width: 10, height: 10, bgcolor: "success.main", border: "2px solid", borderColor: "background.paper", borderRadius: "50%" }} />
            }
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                background: "linear-gradient(135deg, #6C50BF 0%, #492ba3 100%)",
                color: "white",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {(user.name || "U").slice(0, 1).toUpperCase()}
            </Avatar>
          </Badge>
          {open && (
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.2 }} noWrap>
                {user.name}
              </Typography>
              <Typography sx={{ fontSize: 11, color: "text.secondary", textTransform: "capitalize" }} noWrap>
                {user.role}
              </Typography>
            </Box>
          )}
        </Stack>
      )}
    </Box>
  );

  if (mobile) {
    return (
      <Drawer
        variant="temporary"
        open={open}
        onClose={onToggle}
        ModalProps={{ keepMounted: true }}
        sx={{ "& .MuiDrawer-paper": { width: SIDEBAR_WIDTH, borderRight: "1px solid", borderColor: "divider" } }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        transition: theme.transitions.create("width"),
        "& .MuiDrawer-paper": {
          width,
          transition: theme.transitions.create("width"),
          overflowX: "hidden",
          borderRight: "1px solid",
          borderColor: "divider",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}

export { SIDEBAR_WIDTH, SIDEBAR_WIDTH_COLLAPSED };
