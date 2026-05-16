import React from "react";
import { PageHeader, GlassCard, Badge } from "../components/ui";
import { employees } from "../mockData";

const statusTone = {
  active: "success",
  on_leave: "warning",
  probation: "neutral",
};

export default function EmployeesPage() {
  return (
    <div className="mg-page">
      <PageHeader
        title="People directory"
        subtitle="Unified roster synced with your MG Works shell — polish layer on HRMS foundations."
      />
      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-mg-border text-xs uppercase tracking-wider text-mg-muted">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium">Dept</th>
              <th className="px-5 py-3 font-medium">Location</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} className="mg-table-row last:border-0">
                <td className="px-5 py-3 font-medium text-mg-text">{emp.name}</td>
                <td className="px-5 py-3 text-mg-muted">{emp.role}</td>
                <td className="px-5 py-3 text-mg-muted">{emp.dept}</td>
                <td className="px-5 py-3 text-mg-muted">{emp.location}</td>
                <td className="px-5 py-3">
                  <Badge variant={statusTone[emp.status] || "neutral"}>{emp.status.replace("_", " ")}</Badge>
                </td>
                <td className="px-5 py-3 text-mg-muted">{emp.joinDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}
