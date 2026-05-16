import React from "react";
import { PageHeader, GlassCard, Badge } from "../components/ui";
import { recruitmentPipeline } from "../mockData";

export default function RecruitmentPage() {
  return (
    <div className="mg-page">
      <PageHeader title="Talent pipeline" subtitle="Open roles mirrored from MG Works recruitment mocks." />
      <div className="grid gap-4 md:grid-cols-2">
        {recruitmentPipeline.map((job) => (
          <GlassCard key={job.role}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-mg-text">{job.role}</h3>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-mg-subtle px-3 py-2">
                    <dt className="text-[10px] uppercase text-mg-muted">Applicants</dt>
                    <dd className="font-display text-lg font-bold text-violet-700 dark:text-violet-200">{job.applicants}</dd>
                  </div>
                  <div className="rounded-xl bg-mg-subtle px-3 py-2">
                    <dt className="text-[10px] uppercase text-mg-muted">Interviews</dt>
                    <dd className="font-display text-lg font-bold text-cyan-700 dark:text-cyan-100">{job.interviewing}</dd>
                  </div>
                  <div className="rounded-xl bg-mg-subtle px-3 py-2">
                    <dt className="text-[10px] uppercase text-mg-muted">Offers</dt>
                    <dd className="font-display text-lg font-bold text-emerald-700 dark:text-emerald-200">{job.offers}</dd>
                  </div>
                </dl>
              </div>
              <Badge variant={job.open ? "success" : "neutral"}>{job.open ? "Open" : "Closed"}</Badge>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
