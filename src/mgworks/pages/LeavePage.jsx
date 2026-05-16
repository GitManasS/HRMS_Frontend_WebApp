import React from "react";
import { PageHeader, GlassCard, Badge } from "../components/ui";
import { leaveRequests } from "../mockData";

const leaveVariant = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export default function LeavePage() {
  return (
    <div className="mg-page">
      <PageHeader
        title="Leave operations"
        subtitle="Queue borrowed from MG Works mocks — connects to approvals in your deployed backend."
      />
      <GlassCard className="space-y-4">
        {leaveRequests.map((req) => (
          <article
            key={req.id}
            className="mg-subtle-panel flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
          >
            <div>
              <p className="font-medium text-mg-text">{req.employee}</p>
              <p className="text-xs text-mg-muted">
                {req.type} · {req.from} → {req.to} ({req.days}d)
              </p>
            </div>
            <Badge variant={leaveVariant[req.status] || "neutral"}>{req.status}</Badge>
          </article>
        ))}
      </GlassCard>
    </div>
  );
}
