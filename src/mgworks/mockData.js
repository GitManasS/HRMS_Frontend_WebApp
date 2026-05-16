/** MG Works HRMS — demo data for workspace UI */

export const dashboardStats = [
  { id: "headcount", label: "Active employees", value: 248, delta: "+12%", trend: "up", hint: "vs last month" },
  { id: "attrition", label: "Attrition (YTD)", textValue: "3.2%", delta: "-0.4%", trend: "down", hint: "rolling 12 mo" },
  { id: "leave", label: "Leave approvals pending", value: 18, delta: "5 urgent", trend: "neutral", hint: "SLA 48h" },
  { id: "payroll", label: "Payroll status", textValue: "Ready", delta: "May cycle", trend: "up", hint: "draft locked" },
];

export const trendSeries = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  hires: [4, 7, 5, 9, 6, 8],
  exits: [1, 2, 1, 3, 2, 1],
};

export const employees = [
  {
    id: "e1",
    name: "Manas Gupta",
    role: "Principal Engineer",
    dept: "Engineering",
    location: "Remote • IN",
    status: "active",
    joinDate: "2022-03-14",
  },
  {
    id: "e2",
    name: "Aisha Khan",
    role: "HR Partner",
    dept: "People",
    location: "Bengaluru",
    status: "active",
    joinDate: "2021-08-01",
  },
  {
    id: "e3",
    name: "Jordan Lee",
    role: "Finance Ops",
    dept: "Finance",
    location: "Singapore",
    status: "on_leave",
    joinDate: "2023-01-16",
  },
  {
    id: "e4",
    name: "Sofia Martins",
    role: "Product Designer",
    dept: "Product",
    location: "Remote • EU",
    status: "active",
    joinDate: "2024-06-01",
  },
  {
    id: "e5",
    name: "Dev Patel",
    role: "Backend Developer",
    dept: "Engineering",
    location: "Hyderabad",
    status: "probation",
    joinDate: "2025-02-10",
  },
];

export const leaveRequests = [
  { id: "l1", employee: "Sofia Martins", type: "Annual", from: "2025-05-20", to: "2025-05-24", status: "pending", days: 5 },
  { id: "l2", employee: "Jordan Lee", type: "Sick", from: "2025-05-12", to: "2025-05-13", status: "approved", days: 2 },
  { id: "l3", employee: "Dev Patel", type: "WFH", from: "2025-05-16", to: "2025-05-16", status: "pending", days: 1 },
  { id: "l4", employee: "Aisha Khan", type: "Annual", from: "2025-06-02", to: "2025-06-13", status: "pending", days: 10 },
];

export const payrollSummary = {
  period: "May 2025",
  grossRun: 18420000,
  statutory: 2190000,
  netPayable: 14580000,
  runsCompleted: 2,
  nextRunDate: "2025-05-28",
};

export const recruitmentPipeline = [
  { role: "Staff Engineer — Platform", open: true, applicants: 42, interviewing: 5, offers: 1 },
  { role: "HR Generalist", open: true, applicants: 28, interviewing: 3, offers: 0 },
  { role: "Financial Analyst II", open: false, applicants: 0, interviewing: 0, offers: 0 },
];

export const aiInsights = [
  {
    id: "a1",
    title: "Schedule 1:1s in Design",
    body: "Voluntary turnover keyword uptick in exit interviews for Product Design. Consider manager roundtables.",
    impact: "medium",
  },
  {
    id: "a2",
    title: "Shift overlap on May 22",
    body: "Three teams requested PTO the same Friday. Suggest staggered approvals to keep coverage ≥70%.",
    impact: "high",
  },
  {
    id: "a3",
    title: "Onboarding checklist gap",
    body: "8% of new hires in Q1 missed compliance attestation within 7 days. Nudge workflow available.",
    impact: "low",
  },
];

export const notifications = [
  { id: "n1", title: "Payroll draft published", body: "May payroll is ready for HR sign-off.", time: "2h ago", read: false },
  { id: "n2", title: "New candidate applied", body: "Staff Engineer — Platform · Priya N.", time: "5h ago", read: false },
  { id: "n3", title: "Policy acknowledgment", body: "Remote work policy · 94% completion.", time: "Yesterday", read: true },
  { id: "n4", title: "Birthdays this week", body: "3 teammates — see team pulse.", time: "Yesterday", read: true },
];

export const attendanceHeatmapWeeks = [
  { week: "W1", values: [0.92, 0.88, 0.95, 0.9, 0.87, 0.4, 0.2] },
  { week: "W2", values: [0.91, 0.93, 0.89, 0.94, 0.9, 0.55, 0.15] },
  { week: "W3", values: [0.9, 0.91, 0.92, 0.88, 0.93, 0.48, 0.22] },
  { week: "W4", values: [0.93, 0.89, 0.91, 0.9, 0.92, 0.62, 0.18] },
];

export const weekDayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
