import React from "react";
import { PageHeader, GlassCard } from "../components/ui";
import { notifications } from "../mockData";

export default function NotificationsPage() {
  return (
    <div className="mg-page">
      <PageHeader title="Inbox" subtitle="Workspace notifications seeded from MG Works mockData." />
      <GlassCard className="divide-y divide-mg-border p-0">
        {notifications.map((n) => (
          <div key={n.id} className={`flex flex-col gap-1 px-5 py-4 ${n.read ? "opacity-60" : ""}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium text-mg-text">{n.title}</p>
              <time className="text-xs text-mg-muted">{n.time}</time>
            </div>
            <p className="text-sm text-mg-muted">{n.body}</p>
          </div>
        ))}
      </GlassCard>
    </div>
  );
}
