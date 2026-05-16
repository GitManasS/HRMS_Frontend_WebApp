import React, { useMemo } from "react";
import { HiUsers, HiArrowTrendingDown, HiCalendarDays, HiBanknotes } from "react-icons/hi2";
import { Link } from "react-router-dom";
import { PageHeader, StatCard, GlassCard, Badge } from "../components/ui";
import AreaTrendChart from "../components/charts/AreaTrendChart";
import { dashboardStats, trendSeries, aiInsights } from "../mockData";

const statIcons = {
  headcount: HiUsers,
  attrition: HiArrowTrendingDown,
  leave: HiCalendarDays,
  payroll: HiBanknotes,
};

export default function DashboardPage() {
  const cards = useMemo(
    () =>
      dashboardStats.map((s) => ({
        ...s,
        Icon: statIcons[s.id] || HiUsers,
      })),
    []
  );

  return (
    <div className="mg-page">
      <PageHeader
        title="Executive overview"
        subtitle="Snapshot of workforce health, hiring motion, and approvals — MG Works HRMS."
        actions={
          <Link to="/workspace/recruitment" className="text-sm font-medium text-cyan-700 hover:text-cyan-800 dark:text-cyan-300/90 dark:hover:text-cyan-200">
            Jump to hiring →
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((s) => (
          <StatCard
            key={s.id}
            label={s.label}
            value={s.value}
            suffix={s.suffix}
            textValue={s.textValue}
            delta={s.delta}
            hint={s.hint}
            icon={s.Icon}
          />
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <GlassCard className="lg:col-span-3">
          <h3 className="font-display text-sm font-semibold text-mg-text">Talent flow</h3>
          <p className="text-xs text-mg-muted">Rolling workforce adds vs separations</p>
          <AreaTrendChart
            className="mt-4"
            labels={trendSeries.labels}
            hires={trendSeries.hires}
            exits={trendSeries.exits}
          />
        </GlassCard>
        <GlassCard className="lg:col-span-2">
          <h3 className="font-display text-sm font-semibold text-mg-text">Signals</h3>
          <p className="mt-0.5 text-xs text-mg-muted">AI-assisted highlights (workspace preview)</p>
          <ul className="mt-4 space-y-3">
            {aiInsights.map((a) => (
              <li key={a.id} className="mg-subtle-panel rounded-xl p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-mg-text">{a.title}</p>
                  <Badge variant={a.impact === "high" ? "warning" : a.impact === "medium" ? "default" : "neutral"}>
                    {a.impact}
                  </Badge>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-mg-muted">{a.body}</p>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>
    </div>
  );
}
