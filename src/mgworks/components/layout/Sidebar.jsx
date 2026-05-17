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
  HiXMark,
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

function NavItem({ to, label, icon: Icon, onNavigate }) {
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
      onClick={onNavigate}
      className={cn("mg-nav-item mg-focus-ring", active && "mg-nav-item--active")}
    >
      <Icon className="mg-nav-item__icon" aria-hidden />
      <span className="truncate">{label}</span>
    </NavLink>
  );
}

function NavSection({ section, hasRole, onNavigate }) {
  const items = section.items.filter(
    (item) => !item.roles || item.roles.some((r) => hasRole(r))
  );
  if (!items.length) return null;

  return (
    <div>
      <p className="mg-sidebar__section-label">{section.title}</p>
      <div className="flex flex-col gap-0.5">
        {items.map((item) => (
          <NavItem key={`${item.to}-${item.label}`} {...item} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}

export default function Sidebar({ open = false, onClose }) {
  const { hasRole } = useAuth();
  const visibleSections = NAV_SECTIONS.filter(
    (s) => !s.roles || s.roles.some((r) => hasRole(r))
  );
  const onNavigate = () => onClose?.();

  return (
    <aside
      className={cn("mg-sidebar", open && "mg-sidebar--open")}
      aria-label="Main navigation"
    >
      <div className="mg-sidebar__head">
        <div className="flex min-w-0 items-center gap-3">
          <span className="mg-sidebar__mark">MG</span>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold leading-tight">MG Works</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-mg-muted">Workspace</p>
          </div>
        </div>
        <button type="button" className="mg-sidebar__close mg-focus-ring" onClick={onClose} aria-label="Close menu">
          <HiXMark className="h-5 w-5" />
        </button>
      </div>

      <nav className="mg-sidebar__nav">
        {visibleSections.map((section) => (
          <NavSection key={section.title} section={section} hasRole={hasRole} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="mg-sidebar__foot">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-mg-muted">Built by</p>
        <p className="mt-0.5 text-sm font-semibold text-mg-text">Manas Gupta</p>
      </div>
    </aside>
  );
}
