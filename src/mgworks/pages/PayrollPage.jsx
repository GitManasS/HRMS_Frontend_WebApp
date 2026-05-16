import React from "react";
import { HiCalendarDays } from "react-icons/hi2";
import { PageHeader, GlassCard, AnimatedNumber } from "../components/ui";
import { payrollSummary } from "../mockData";

function formatINR(val) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val);
}

export default function PayrollPage() {
  const p = payrollSummary;
  return (
    <div className="mg-page">
      <PageHeader title="Payroll cockpit" subtitle={`Cycle preview · ${p.period}`} />
      <div className="grid gap-4 md:grid-cols-3">
        <GlassCard>
          <p className="text-xs uppercase tracking-wider text-mg-muted">Gross runway</p>
          <p className="mt-2 font-display text-2xl font-bold text-mg-text">
            <AnimatedNumber value={p.grossRun} format={(n) => formatINR(typeof n === "number" ? n : 0)} />
          </p>
          <p className="mt-2 text-xs text-mg-muted">Accrued comp before deductions</p>
        </GlassCard>
        <GlassCard>
          <p className="text-xs uppercase tracking-wider text-mg-muted">Statutory reservoir</p>
          <p className="mt-2 font-display text-2xl font-bold text-cyan-200/95">
            <AnimatedNumber value={p.statutory} format={(n) => formatINR(typeof n === "number" ? n : 0)} />
          </p>
          <p className="mt-2 text-xs text-mg-muted">PF, ESI, PT & tax holds</p>
        </GlassCard>
        <GlassCard>
          <p className="text-xs uppercase tracking-wider text-mg-muted">Net payable</p>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-200/90">
            <AnimatedNumber value={p.netPayable} format={(n) => formatINR(typeof n === "number" ? n : 0)} />
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-xl bg-mg-subtle px-3 py-1 text-xs text-mg-muted">
              <HiCalendarDays className="h-4 w-4" />
              Next run {p.nextRunDate}
            </span>
            <span className="rounded-xl bg-mg-subtle px-3 py-1 text-xs text-mg-muted">
              {p.runsCompleted} runs locked
            </span>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
