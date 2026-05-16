import React from "react";
import { cn } from "../../lib/cn";

function intensityColor(t) {
  if (t >= 0.85) return "bg-cyan-400/80";
  if (t >= 0.65) return "bg-violet-500/65";
  if (t >= 0.4) return "bg-violet-600/35";
  if (t > 0) return "bg-slate-400/40 dark:bg-slate-500/25";
  return "bg-slate-200 dark:bg-white/5";
}

export default function AttendanceHeatmap({
  weeks,
  dayLabels,
  className,
}) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <div className="min-w-[320px]">
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `72px repeat(${dayLabels.length}, minmax(0, 1fr))` }}
        >
          <div />
          {dayLabels.map((d) => (
            <div key={d} className="text-center text-[10px] font-medium uppercase text-mg-muted">
              {d}
            </div>
          ))}
          {weeks.map((row) => (
            <React.Fragment key={row.week}>
              <div className="flex items-center text-xs font-medium text-mg-muted">{row.week}</div>
              {row.values.map((v, i) => (
                <div
                  key={`${row.week}-${i}`}
                  className={cn(
                    "aspect-square min-h-[28px] rounded-md border border-mg-border transition-transform hover:scale-105",
                    intensityColor(v)
                  )}
                  title={`${row.week} ${dayLabels[i]}: ${Math.round(v * 100)}% presence`}
                />
              ))}
            </React.Fragment>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-mg-muted">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded bg-slate-200 dark:bg-white/5" /> Off
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded bg-slate-500/25" /> Low
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded bg-violet-600/35" /> Mid
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded bg-violet-500/65" /> High
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded bg-cyan-400/80" /> Peak
          </span>
        </div>
      </div>
    </div>
  );
}
