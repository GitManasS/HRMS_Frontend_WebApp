import React from "react";
import { PageHeader, GlassCard } from "../components/ui";
import AttendanceHeatmap from "../components/charts/AttendanceHeatmap";
import { attendanceHeatmapWeeks, weekDayLabels } from "../mockData";

export default function AttendancePage() {
  return (
    <div className="mg-page">
      <PageHeader
        title="Attendance radar"
        subtitle="Rolling presence grid — illustrative heatmap wired to MG Works chart primitives."
      />
      <GlassCard>
        <h3 className="font-display text-sm font-semibold text-mg-text">Team presence intensity</h3>
        <p className="text-xs text-mg-muted">Higher saturation = tighter coverage during weekdays.</p>
        <AttendanceHeatmap className="mt-6" weeks={attendanceHeatmapWeeks} dayLabels={weekDayLabels} />
      </GlassCard>
    </div>
  );
}
