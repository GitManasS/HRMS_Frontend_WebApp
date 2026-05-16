import React, { useState } from "react";
import { Box, Button, Grid, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, SectionCard, DateRangePicker, EmptyState } from "../ui";

const SOURCES = ["employees", "attendance", "leaves", "payroll", "reimbursements"];
const GROUP_OPTIONS = {
  employees: ["department", "jobLocation", "workMode", "role", "employmentStatus"],
  attendance: ["status", "checkInSource", "employeeId"],
  leaves: ["leaveType", "status", "manager"],
  payroll: ["month", "employeeId"],
  reimbursements: ["status", "employeeId"],
};

export default function CustomReportBuilder() {
  const [source, setSource] = useState("employees");
  const [groupBy, setGroupBy] = useState("department");
  const [metric, setMetric] = useState("count");
  const [metricField, setMetricField] = useState("");
  const [dateRange, setDateRange] = useState({ from: null, to: null });
  const [chartType, setChartType] = useState("bar");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    try {
      const res = await api.post("/api/analytics/custom-report", { source, groupBy, metric, metricField, dateRange });
      setRows(res.data.data.rows || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };

  const valueKey = metric === "sum" ? "sum" : metric === "avg" ? "avg" : "count";
  const labels = rows.map((r) => r._id || "—");
  const values = rows.map((r) => r[valueKey] || 0);
  const chartData = {
    labels,
    datasets: [{ label: metric, data: values, backgroundColor: ["#1E40AF", "#14B8A6", "#F59E0B", "#EF4444", "#8B5CF6", "#10B981", "#F97316", "#3B82F6"] }],
  };

  return (
    <Box p={3}>
      <PageHeader title="Custom Report Builder" subtitle="Build ad-hoc reports with any data source" icon={<AutoGraphIcon />} />

      <SectionCard>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <TextField size="small" select fullWidth label="Data Source" value={source} onChange={(e) => { setSource(e.target.value); setGroupBy(GROUP_OPTIONS[e.target.value][0]); }}>
              {SOURCES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField size="small" select fullWidth label="Group By" value={groupBy} onChange={(e) => setGroupBy(e.target.value)}>
              {GROUP_OPTIONS[source].map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField size="small" select fullWidth label="Metric" value={metric} onChange={(e) => setMetric(e.target.value)}>
              <MenuItem value="count">Count</MenuItem>
              <MenuItem value="sum">Sum</MenuItem>
              <MenuItem value="avg">Average</MenuItem>
            </TextField>
          </Grid>
          {metric !== "count" && (
            <Grid item xs={6} sm={2}>
              <TextField size="small" fullWidth label="Field" value={metricField} onChange={(e) => setMetricField(e.target.value)} helperText="e.g. grossSalary" />
            </Grid>
          )}
          <Grid item xs={12} sm={2}>
            <DateRangePicker from={dateRange.from} to={dateRange.to} onChange={setDateRange} />
          </Grid>
          <Grid item xs={12}>
            <Stack direction="row" spacing={1}>
              <Button variant="contained" startIcon={<PlayArrowIcon />} onClick={run} disabled={loading}>{loading ? "Running..." : "Run Report"}</Button>
              <TextField size="small" select label="Chart" value={chartType} onChange={(e) => setChartType(e.target.value)} sx={{ minWidth: 140 }}>
                <MenuItem value="table">Table</MenuItem>
                <MenuItem value="bar">Bar</MenuItem>
                <MenuItem value="line">Line</MenuItem>
                <MenuItem value="doughnut">Doughnut</MenuItem>
              </TextField>
            </Stack>
          </Grid>
        </Grid>
      </SectionCard>

      <Box mt={3}>
        <SectionCard title="Results" subtitle={`${rows.length} row(s)`}>
          {rows.length === 0 ? <EmptyState title="Click Run to see results" />
            : chartType === "table" ? (
              <Table size="small">
                <TableHead><TableRow><TableCell>{groupBy}</TableCell><TableCell align="right">{valueKey}</TableCell></TableRow></TableHead>
                <TableBody>
                  {rows.map((r, i) => <TableRow key={i}><TableCell>{r._id || "—"}</TableCell><TableCell align="right">{r[valueKey]}</TableCell></TableRow>)}
                </TableBody>
              </Table>
            ) : chartType === "doughnut" ? <Box sx={{ maxWidth: 520, mx: "auto" }}><Doughnut data={chartData} /></Box>
            : chartType === "line" ? <Line data={chartData} />
            : <Bar data={chartData} />}
        </SectionCard>
      </Box>
    </Box>
  );
}
