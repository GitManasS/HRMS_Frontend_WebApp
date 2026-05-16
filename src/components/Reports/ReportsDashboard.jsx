import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Grid, MenuItem, Stack, TextField, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { Bar, Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js";
import { toast } from "react-toastify";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function currency(n) { return `₹${(Number(n) || 0).toLocaleString("en-IN")}`; }

export default function ReportsDashboard() {
  const [tab, setTab] = useState("headcount");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [year, setYear] = useState(new Date().getFullYear());
  const [headcount, setHeadcount] = useState(null);
  const [attrition, setAttrition] = useState(null);
  const [leave, setLeave] = useState(null);
  const [payroll, setPayroll] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [expenses, setExpenses] = useState(null);

  const loadAll = async () => {
    try {
      const [h, a, l, p, at, ex] = await Promise.allSettled([
        apiGet(endpoints.reports.headcount),
        apiGet(`${endpoints.reports.attrition}?year=${year}`),
        apiGet(`${endpoints.reports.leaveUtilization}?year=${year}`),
        apiGet(`${endpoints.reports.payrollSummary}?month=${month}`),
        apiGet(`${endpoints.reports.attendanceSummary}?month=${month}`),
        apiGet(`${endpoints.reports.expensesByCategory}?month=${month}`),
      ]);
      if (h.status === "fulfilled") setHeadcount(h.value.data);
      if (a.status === "fulfilled") setAttrition(a.value.data);
      if (l.status === "fulfilled") setLeave(l.value.data);
      if (p.status === "fulfilled") setPayroll(p.value.data);
      if (at.status === "fulfilled") setAttendance(at.value.data);
      if (ex.status === "fulfilled") setExpenses(ex.value.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  useEffect(() => { loadAll(); }, [month, year]);

  return (
    <Box p={3}>
      <Typography component="h1" variant="h4" gutterBottom>Reports & Analytics</Typography>

      <Stack direction="row" spacing={2} mb={3}>
        <TextField type="month" label="Month" InputLabelProps={{ shrink: true }} value={month} onChange={(e) => setMonth(e.target.value)} />
        <TextField type="number" label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))} />
      </Stack>

      <Grid container spacing={2}>
        <Grid item xs={12} md={3}><Card><CardContent><Typography variant="overline">Active Headcount</Typography><Typography variant="h4">{headcount?.active ?? "—"}</Typography></CardContent></Card></Grid>
        <Grid item xs={12} md={3}><Card><CardContent><Typography variant="overline">Attrition %</Typography><Typography variant="h4">{attrition?.annualAttritionRatePercent ?? 0}%</Typography></CardContent></Card></Grid>
        <Grid item xs={12} md={3}><Card><CardContent><Typography variant="overline">Payroll (Net)</Typography><Typography variant="h5">{currency(payroll?.summary?.totalNet || 0)}</Typography></CardContent></Card></Grid>
        <Grid item xs={12} md={3}><Card><CardContent><Typography variant="overline">TDS Deducted</Typography><Typography variant="h5">{currency(payroll?.summary?.totalTds || 0)}</Typography></CardContent></Card></Grid>
      </Grid>

      <Grid container spacing={2} mt={1}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Headcount by Department</Typography>
            {headcount?.byDepartment?.length ? (
              <Bar
                data={{
                  labels: headcount.byDepartment.map((d) => d._id),
                  datasets: [{ label: "Employees", data: headcount.byDepartment.map((d) => d.count), backgroundColor: "#1E40AF" }],
                }}
                options={{ responsive: true }}
                aria-label="Bar chart showing employee headcount by department"
              />
            ) : <Typography color="text.secondary">No data</Typography>}
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Work Mode Distribution</Typography>
            {headcount?.byWorkMode?.length ? (
              <Doughnut
                data={{
                  labels: headcount.byWorkMode.map((d) => d._id || "Unknown"),
                  datasets: [{ data: headcount.byWorkMode.map((d) => d.count), backgroundColor: ["#1E40AF", "#14B8A6", "#F59E0B", "#EF4444"] }],
                }}
                aria-label="Doughnut chart showing distribution of employees across work modes"
              />
            ) : <Typography color="text.secondary">No data</Typography>}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Leave Utilization {year}</Typography>
            {leave?.byType?.length ? (
              <Bar
                data={{
                  labels: leave.byType.map((d) => d._id),
                  datasets: [{ label: "Days", data: leave.byType.map((d) => d.totalDays), backgroundColor: "#14B8A6" }],
                }}
                aria-label={`Bar chart showing leave days used by type for ${year}`}
              />
            ) : <Typography color="text.secondary">No approved leaves</Typography>}
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Expenses by Category</Typography>
            {expenses?.rows?.length ? (
              <Doughnut
                data={{
                  labels: expenses.rows.map((e) => e._id || "Other"),
                  datasets: [{ data: expenses.rows.map((e) => e.total), backgroundColor: ["#1E40AF", "#14B8A6", "#F59E0B", "#EF4444", "#8B5CF6", "#10B981"] }],
                }}
                aria-label="Doughnut chart showing expense totals by category"
              />
            ) : <Typography color="text.secondary">No expenses</Typography>}
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Monthly Attendance — {month}</Typography>
            {/* Wrap raw <Table> in <TableContainer> so the 6-column layout
                scrolls horizontally on mobile instead of overflowing the page.
                tabIndex=0 + role=region lets keyboard users scroll the table
                (axe-core scrollable-region-focusable). */}
            <TableContainer tabIndex={0} role="region" aria-label="Monthly attendance summary table">
              <Table size="small">
                <TableHead><TableRow><TableCell>Employee</TableCell><TableCell align="right">Total</TableCell><TableCell align="right">Completed</TableCell><TableCell align="right">Half Day</TableCell><TableCell align="right">Absent</TableCell><TableCell align="right">Avg Hours</TableCell></TableRow></TableHead>
                <TableBody>
                  {attendance?.rows?.length ? attendance.rows.slice(0, 20).map((r) => (
                    <TableRow key={r._id}>
                      <TableCell>{r._id}</TableCell>
                      <TableCell align="right">{r.totalDays}</TableCell>
                      <TableCell align="right">{r.completed}</TableCell>
                      <TableCell align="right">{r.halfDay}</TableCell>
                      <TableCell align="right">{r.absent}</TableCell>
                      <TableCell align="right">{(r.avgHours || 0).toFixed(1)}</TableCell>
                    </TableRow>
                  )) : <TableRow><TableCell colSpan={6}>No data</TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
