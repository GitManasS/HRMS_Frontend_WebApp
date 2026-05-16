import React, { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, DateRangePicker } from "../ui";

export default function AuditLog() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState({ from: null, to: null });

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (range.from) params.set("from", range.from);
      if (range.to) params.set("to", range.to);
      const res = await api.get(`/api/security/audit-log?${params}`);
      setRows(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [range]);

  const columns = [
    { field: "timestamp", label: "When", render: (r) => new Date(r.timestamp).toLocaleString() },
    { field: "actorName", label: "Actor", render: (r) => `${r.actorName || "System"}${r.actorId ? ` (${r.actorId})` : ""}` },
    { field: "action", label: "Action" },
    { field: "resource", label: "Resource" },
    { field: "resourceId", label: "Resource ID" },
    { field: "severity", label: "Severity", render: (r) => <StatusChip status={r.severity} /> },
    { field: "method", label: "Method" },
    { field: "path", label: "Path", wrap: true },
    { field: "ip", label: "IP" },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Audit Log" subtitle="Every sensitive action in the system" icon={<HistoryIcon />}
        actions={[<DateRangePicker key="dr" from={range.from} to={range.to} onChange={setRange} />]} />

      <DataTable rows={rows} columns={columns} loading={loading}
        filters={[{ key: "severity", label: "Severity", field: "severity", options: ["info", "warning", "critical"].map((s) => ({ value: s, label: s })) }]}
        emptyTitle="No audit entries" exportFilename="audit-log.csv" />
    </Box>
  );
}
