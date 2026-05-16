export const TEAM_COLORS = {
  mechanical: "#F97316",
  hardware: "#0EA5E9",
  firmware: "#8B5CF6",
  software: "#6C50BF",
  datascience: "#10B981",
  ml: "#10B981",
  qa: "#EF4444",
  product: "#F59E0B",
  design: "#EC4899",
  devops: "#64748B",
  operations: "#64748B",
  hr: "#14B8A6",
  other: "#6B7280",
};

export const STATUS_META = {
  backlog: { label: "Backlog", color: "#9CA3AF", bg: "#F3F4F6" },
  todo: { label: "To Do", color: "#5C85FF", bg: "#EDF3FA" },
  in_progress: { label: "In Progress", color: "#6C50BF", bg: "#F4EDFA" },
  in_review: { label: "In Review", color: "#F59E0B", bg: "#FEF3C7" },
  blocked: { label: "Blocked", color: "#EF4444", bg: "#FEE2E2" },
  done: { label: "Done", color: "#39C645", bg: "#EDFAF2" },
  cancelled: { label: "Cancelled", color: "#64748B", bg: "#F1F5F9" },
};

export const PRIORITY_META = {
  low: { label: "Low", color: "#64748B", icon: "↓" },
  medium: { label: "Medium", color: "#F59E0B", icon: "=" },
  high: { label: "High", color: "#EF4444", icon: "↑" },
  critical: { label: "Critical", color: "#DC2626", icon: "⚡" },
};

export const TYPE_META = {
  epic: { label: "Epic", color: "#8B5CF6" },
  story: { label: "Story", color: "#10B981" },
  task: { label: "Task", color: "#6C50BF" },
  bug: { label: "Bug", color: "#EF4444" },
  spike: { label: "Spike", color: "#F59E0B" },
  chore: { label: "Chore", color: "#64748B" },
};

export const HEALTH_META = {
  on_track: { label: "On Track", color: "#39C645", bg: "#EDFAF2" },
  at_risk: { label: "At Risk", color: "#F59E0B", bg: "#FEF3C7" },
  off_track: { label: "Off Track", color: "#EF4444", bg: "#FEE2E2" },
};

export const BOARD_COLUMNS = ["backlog", "todo", "in_progress", "in_review", "blocked", "done"];

export const statusColor = (s) => STATUS_META[s]?.color || "#9CA3AF";
export const statusBg = (s) => STATUS_META[s]?.bg || "#F3F4F6";
export const statusLabel = (s) => STATUS_META[s]?.label || s;
export const priorityColor = (p) => PRIORITY_META[p]?.color || "#64748B";
export const teamColor = (type) => TEAM_COLORS[type] || TEAM_COLORS.other;

export const daysBetween = (a, b) => Math.ceil((new Date(b) - new Date(a)) / 86400000);

export const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "—";
export const formatDateTime = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
