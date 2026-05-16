import React, { useEffect, useState } from "react";
import { Box, Grid, Paper, Stack, Typography } from "@mui/material";
import DiversityIcon from "@mui/icons-material/Diversity3";
import { Bar, Doughnut } from "react-chartjs-2";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, StatCard, Money } from "../ui";

export default function DEIDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    (async () => {
      try { const res = await api.get("/api/analytics/dei"); setData(res.data.data); }
      catch (err) { toast.error(extractErrorMessage(err)); }
    })();
  }, []);

  if (!data) return <Box p={4}>Loading DEI metrics...</Box>;

  return (
    <Box p={3}>
      <PageHeader title="Diversity & Organization Insights" subtitle="Department, location, and tenure distribution" icon={<DiversityIcon />} />

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Total Employees" value={data.total} /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Locations" value={data.byLocation?.length || 0} /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Departments" value={data.byDepartment?.length || 0} /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Avg Headcount / Dept" value={Math.round((data.total || 0) / Math.max(1, data.byDepartment?.length || 1))} /></Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Department Distribution</Typography>
            <Bar data={{
              labels: data.byDepartment.map((d) => d._id || "Unassigned"),
              datasets: [{ data: data.byDepartment.map((d) => d.count), backgroundColor: "#1E40AF", label: "Employees" }],
            }} />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Tenure Distribution</Typography>
            <Doughnut data={{
              labels: ["< 1 year", "1-3 years", "3-5 years", "5-10 years", "10+ years"],
              datasets: [{ data: (data.byTenure || []).map((d) => d.count), backgroundColor: ["#F59E0B", "#14B8A6", "#1E40AF", "#8B5CF6", "#10B981"] }],
            }} />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Location Distribution</Typography>
            <Doughnut data={{
              labels: data.byLocation.map((d) => d._id || "Unknown"),
              datasets: [{ data: data.byLocation.map((d) => d.count), backgroundColor: ["#1E40AF", "#14B8A6", "#F59E0B", "#EF4444", "#8B5CF6"] }],
            }} />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" mb={1}>Average CTC by Department</Typography>
            <Stack spacing={1}>
              {(data.avgCtc || []).map((d) => (
                <Stack key={d._id || "x"} direction="row" justifyContent="space-between">
                  <Typography>{d._id || "Unassigned"}</Typography>
                  <Typography fontWeight={500}><Money amount={d.avgCtc} digits={0} /></Typography>
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
