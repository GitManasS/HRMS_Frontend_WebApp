import React, { useState } from "react";
import { Alert, Box, Button, Grid, MenuItem, Stack, TextField, Typography } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import GavelIcon from "@mui/icons-material/Gavel";
import { toast } from "react-toastify";
import { PageHeader, SectionCard } from "../ui";
import { getToken } from "../../api/client";

async function download(url, filename) {
  try {
    const token = getToken();
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(body.message || "Download failed");
    }
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success(`${filename} downloaded`);
  } catch (err) {
    toast.error(err.message || "Download failed");
  }
}

const STATES = ["Maharashtra", "Karnataka", "Tamil Nadu", "Telangana", "West Bengal", "Gujarat", "Kerala", "Delhi", "Uttar Pradesh", "Haryana"];

export default function StatutoryExports() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [state, setState] = useState("");
  const [fy, setFy] = useState(() => {
    const d = new Date();
    const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
    return `${y}-${y + 1}`;
  });
  const [quarter, setQuarter] = useState("Q1");

  return (
    <Box p={3}>
      <PageHeader
        title="Statutory Exports"
        subtitle="PF ECR, ESI, 24Q TDS, PT & LWF register downloads"
        icon={<GavelIcon />}
      />

      <SectionCard title="Filters">
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" type="month" label="Month" InputLabelProps={{ shrink: true }} value={month} onChange={(e) => setMonth(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" select label="State (optional for PT/LWF)" value={state} onChange={(e) => setState(e.target.value)}>
              <MenuItem value="">All States</MenuItem>
              {STATES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>
      </SectionCard>

      <Box mt={3}>
        <SectionCard title="Monthly Filings">
          <Stack spacing={1.5}>
            <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
              <Box>
                <Typography fontWeight={600}>PF ECR (Electronic Challan cum Return)</Typography>
                <Typography variant="caption" color="text.secondary">Tilde-delimited format for EPFO portal upload</Typography>
              </Box>
              <Button startIcon={<DownloadIcon />} onClick={() => download(`/api/statutory/pf-ecr?month=${month}`, `pf-ecr-${month}.txt`)}>
                Download
              </Button>
            </Stack>
            <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
              <Box>
                <Typography fontWeight={600}>ESI Monthly Contribution</Typography>
                <Typography variant="caption" color="text.secondary">CSV upload for ESIC portal</Typography>
              </Box>
              <Button startIcon={<DownloadIcon />} onClick={() => download(`/api/statutory/esi?month=${month}`, `esi-${month}.csv`)}>
                Download
              </Button>
            </Stack>
            <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
              <Box>
                <Typography fontWeight={600}>Professional Tax Register</Typography>
                <Typography variant="caption" color="text.secondary">Per-state deduction list</Typography>
              </Box>
              <Button startIcon={<DownloadIcon />} onClick={() => download(`/api/statutory/pt-register?month=${month}${state ? `&state=${state}` : ""}`, `pt-${month}${state ? `-${state}` : ""}.csv`)}>
                Download
              </Button>
            </Stack>
            <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
              <Box>
                <Typography fontWeight={600}>LWF (Labour Welfare Fund)</Typography>
                <Typography variant="caption" color="text.secondary">Half-yearly/yearly by state policy</Typography>
              </Box>
              <Button startIcon={<DownloadIcon />} onClick={() => download(`/api/statutory/lwf-register?month=${month}${state ? `&state=${state}` : ""}`, `lwf-${month}${state ? `-${state}` : ""}.csv`)}>
                Download
              </Button>
            </Stack>
            <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
              <Box>
                <Typography fontWeight={600}>Full Payroll Register</Typography>
                <Typography variant="caption" color="text.secondary">All earnings, deductions & statutory in one sheet</Typography>
              </Box>
              <Button startIcon={<DownloadIcon />} onClick={() => download(`/api/statutory/payroll-register?month=${month}`, `payroll-register-${month}.csv`)}>
                Download
              </Button>
            </Stack>
          </Stack>
        </SectionCard>
      </Box>

      <Box mt={3}>
        <SectionCard title="Quarterly TDS (Form 24Q)">
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={6} sm={4}>
              <TextField fullWidth size="small" label="Financial Year" value={fy} onChange={(e) => setFy(e.target.value)} helperText="e.g. 2026-2027" />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth size="small" select label="Quarter" value={quarter} onChange={(e) => setQuarter(e.target.value)}>
                <MenuItem value="Q1">Q1 (Apr-Jun)</MenuItem>
                <MenuItem value="Q2">Q2 (Jul-Sep)</MenuItem>
                <MenuItem value="Q3">Q3 (Oct-Dec)</MenuItem>
                <MenuItem value="Q4">Q4 (Jan-Mar)</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={5}>
              <Button fullWidth variant="contained" startIcon={<DownloadIcon />} onClick={() => download(`/api/statutory/24q?financialYear=${fy}&quarter=${quarter}`, `24Q-${fy}-${quarter}.csv`)}>
                Download 24Q
              </Button>
            </Grid>
          </Grid>
        </SectionCard>
      </Box>

      <Alert severity="info" sx={{ mt: 3 }}>
        Files are generated from existing <b>PayrollRun</b> records. Run payroll for the month first (via Batch Payroll or single payslip generation) before exporting.
      </Alert>
    </Box>
  );
}
