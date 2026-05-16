import React, { useEffect, useState } from "react";
import { Box, Chip, Typography } from "@mui/material";
import WarningIcon from "@mui/icons-material/Warning";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip } from "../ui";

export default function AttritionRisk() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/analytics/attrition-risk");
        setRows(res.data.data || []);
      } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
    })();
  }, []);

  const columns = [
    { field: "name", label: "Employee", render: (r) => <Typography fontWeight={500}>{r.name}</Typography> },
    { field: "employeeId", label: "ID" },
    { field: "department", label: "Department" },
    { field: "designation", label: "Designation" },
    { field: "score", label: "Risk Score", align: "right", render: (r) => <Typography fontWeight={600} color={r.score >= 35 ? "error.main" : r.score >= 20 ? "warning.main" : "text.primary"}>{r.score}</Typography> },
    { field: "risk", label: "Level", render: (r) => <StatusChip status={r.risk} /> },
    { field: "factors", label: "Signals", render: (r) => <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>{(r.factors || []).map((f, i) => <Chip key={i} size="small" label={f} variant="outlined" />)}</Box>, wrap: true },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Attrition Risk" subtitle="Predictive scoring based on tenure, leave, and attendance signals" icon={<WarningIcon />} />
      <DataTable rows={rows} columns={columns} loading={loading}
        filters={[{ key: "risk", label: "Risk", field: "risk", options: [{ value: "high", label: "High" }, { value: "medium", label: "Medium" }, { value: "low", label: "Low" }] }]}
        emptyTitle="No data to analyze" exportFilename="attrition-risk.csv" />
    </Box>
  );
}
