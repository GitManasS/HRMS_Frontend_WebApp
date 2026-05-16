import React from "react";
import { Link } from "react-router-dom";
import { HiLockClosed, HiUserCircle } from "react-icons/hi2";
import { PageHeader, GlassCard, Badge, Button } from "../components/ui";
import { useMGWorksTheme } from "../hooks/useMGWorksTheme";

function AccountRow({ icon: Icon, title, description, to, actionLabel }) {
  return (
    <div className="flex flex-col gap-4 border-b border-mg-border pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="font-medium text-mg-text">{title}</p>
          <p className="text-sm text-mg-muted">{description}</p>
        </div>
      </div>
      <Link to={to} className="shrink-0">
        <Button type="button" variant="outline">
          {actionLabel}
        </Button>
      </Link>
    </div>
  );
}

export default function SettingsPage() {
  const { mode, toggle } = useMGWorksTheme();

  return (
    <div className="mg-page">
      <PageHeader title="Settings" subtitle="Account security and workspace preferences." />

      <GlassCard className="mb-4 space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-mg-muted">Account</p>
        <AccountRow
          icon={HiLockClosed}
          title="Password"
          description="Change the password for your logged-in account."
          to="/ResetPassword"
          actionLabel="Change password"
        />
        <AccountRow
          icon={HiUserCircle}
          title="Profile"
          description="View your personal and work information."
          to="/profile"
          actionLabel="Open profile"
        />
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-mg-muted">Appearance</p>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-mg-text">Theme mode</p>
              <p className="text-sm text-mg-muted">Switch between light and dark mode.</p>
            </div>
            <Badge>{mode}</Badge>
          </div>
          <Button type="button" variant="outline" onClick={toggle}>
            Toggle {mode === "dark" ? "light" : "dark"}
          </Button>
        </GlassCard>
        <GlassCard className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-mg-muted">About</p>
          <p className="font-medium text-mg-text">MG Works HRMS</p>
          <p className="text-sm text-mg-muted">
            Workspace UI for attendance, leave, payroll, and people management.
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="default">MG Works</Badge>
            <Badge variant="neutral">React 18</Badge>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
