import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  HiSquares2X2,
  HiUsers,
  HiClock,
  HiCalendarDays,
  HiBanknotes,
  HiBriefcase,
  HiSparkles,
  HiBell,
  HiCog6Tooth,
  HiReceiptRefund,
  HiGift,
  HiPlusCircle,
  HiUserPlus,
  HiUserGroup,
  HiUserCircle,
  HiSquare3Stack3D,
} from "react-icons/hi2";
import { cn } from "../../lib/cn";
import { useAuth } from "../../../context/AuthContext";

const NAV_SECTIONS = [
  {
    title: "Main",
    items: [
      { to: "/EmployeeDashboard", label: "Overview", icon: HiSquares2X2 },
      { to: "/profile", label: "My profile", icon: HiUserCircle },
      { to: "/profile?tab=org", label: "Organization", icon: HiSquare3Stack3D, roles: ["admin", "hr", "manager"] },
      { to: "/AttendancePortal", label: "Attendance", icon: HiClock },
      { to: "/ApplyForLeave", label: "Apply leave", icon: HiCalendarDays },
      { to: "/holidays", label: "Company holidays", icon: HiGift },
    ],
  },
  {
    title: "Expenses",
    items: [
      { to: "/submit-reimbursement", label: "Submit reimbursement", icon: HiReceiptRefund },
      { to: "/my-reimbursements", label: "My reimbursements", icon: HiBanknotes },
    ],
  },
  {
    title: "Workspace",
    items: [
      { to: "/workspace/payroll", label: "Payroll", icon: HiBanknotes },
      { to: "/workspace/recruitment", label: "Hiring", icon: HiBriefcase },
      { to: "/workspace/ai", label: "AI insights", icon: HiSparkles },
      { to: "/workspace/notifications", label: "Inbox", icon: HiBell },
      { to: "/workspace/settings", label: "Settings", icon: HiCog6Tooth },
    ],
  },
  {
    title: "People & HR",
    roles: ["admin", "hr", "manager"],
    items: [
      { to: "/employees", label: "All employees", icon: HiUserGroup },
      { to: "/create-employee", label: "Add employee", icon: HiUserPlus, roles: ["admin", "hr"] },
    ],
  },
  {
    title: "HR admin",
    roles: ["admin", "hr"],
    items: [
      { to: "/holidays", label: "Manage holidays", icon: HiGift },
      { to: "/HolidayForm", label: "Add holiday", icon: HiPlusCircle },
      { to: "/reimbursements", label: "All reimbursements", icon: HiReceiptRefund },
      { to: "/ArchivedEmployeeList", label: "Archived employees", icon: HiUsers },
    ],
  },
];

function NavItem({ to, label, icon: Icon }) {
  const location = useLocation();
  const wantsOrgTab = to.includes("tab=org");
  const basePath = to.split("?")[0];
  const onOrgTab = new URLSearchParams(location.search).get("tab") === "org";
  const active = wantsOrgTab
    ? location.pathname === basePath && onOrgTab
    : location.pathname === basePath && !onOrgTab;

  return (
    <NavLink
      to={to}
      end={!wantsOrgTab}
      className={cn(
        "mg-focus-ring flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
        active
          ? "bg-violet-600 text-white shadow-md shadow-violet-600/25 dark:bg-violet-500/25 dark:text-white dark:shadow-inner"
          : "text-mg-muted hover:bg-mg-subtle-hover hover:text-mg-text"
      )}
    >
      <Icon className="h-5 w-5 shrink-0 opacity-80" />
      {label}
    </NavLink>
  );
}

function NavSection({ section, hasRole }) {
  const items = section.items.filter(
    (item) => !item.roles || item.roles.some((r) => hasRole(r))
  );
  if (!items.length) return null;

  return (
    <div>
      <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-mg-muted">
        {section.title}
      </p>
      <div className="flex flex-col gap-0.5">
        {items.map((item) => (
          <NavItem key={`${item.to}-${item.label}`} {...item} />
        ))}
      </div>
    </div>
  );
}

export default function Sidebar() {
  const { hasRole } = useAuth();
  const visibleSections = NAV_SECTIONS.filter(
    (s) => !s.roles || s.roles.some((r) => hasRole(r))
  );

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-mg-border bg-mg-surface shadow-card-light dark:shadow-none">
      <div className="flex items-center gap-3 border-b border-mg-border bg-mg-surface-muted/80 px-5 py-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 font-display text-sm font-extrabold text-white shadow-glow">
          MG
        </div>
        <div>
          <p className="font-display text-base font-bold leading-tight text-mg-text">MG Works</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-mg-muted">HRMS</p>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-3 overflow-y-auto p-3">
        {visibleSections.map((section) => (
          <NavSection key={section.title} section={section} hasRole={hasRole} />
        ))}
      </nav>
      <div className="border-t border-mg-border bg-mg-surface-muted/50 px-5 py-4">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-mg-muted">Workspace</p>
        <p className="mt-1 text-xs leading-snug text-mg-muted">
          Crafted by <span className="mg-gradient-text font-semibold">Manas Gupta</span>
        </p>
      </div>
    </aside>
  );
}
