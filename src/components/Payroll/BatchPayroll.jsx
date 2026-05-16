import React, { useState } from "react";
import { Alert, Box, Button, Grid, LinearProgress, Stack, TextField, Typography } from "@mui/material";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, SectionCard, Money, useConfirm } from "../ui";

export default function BatchPayroll() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const confirm = useConfirm();

  const run = async () => {
    const ok = await confirm({
      title: "Run payroll for entire organization?",
      message: `This will generate payslips for ${month} for all active employees. Existing payslips will be overwritten.`,
      confirmText: "Run Payroll",
      destructive: false,
    });
    if (!ok) return;
    setRunning(true);
    try {
      const res = await api.post(endpoints.payroll.batchRun, { month });
      setResult(res.data.data);
      toast.success(`Payroll run complete: ${res.data.data.success} succeeded, ${res.data.data.failed} failed`);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setRunning(false); }
  };

  const downloadNEFT = async () => {
    try {
      const res = await api.get(`${endpoints.payroll.neftAdvice}?month=${month}`);
      const data = res.data.data;
      if (!data?.rows?.length) return toast.info("No payslips for this month yet");
      const csv = [
        "Employee ID,Beneficiary Name,Account Number,IFSC,Bank Name,Amount,Narration",
        ...data.rows.map((r) => [r.employeeId, r.beneficiaryName, r.accountNumber, r.ifsc, r.bankName, r.amount, r.narration].map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(",")),
      ].join("\n");
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `neft-advice-${month}.csv`;
      a.click();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <PageHeader title="Batch Payroll Run" subtitle="Generate payslips for all active employees in one click" icon={<PlayCircleIcon />} />

      <SectionCard title="Run payroll for">
        <Grid container spacing={2} alignItems="flex-end">
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" type="month" label="Pay Month" InputLabelProps={{ shrink: true }} value={month} onChange={(e) => setMonth(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={8}>
            <Stack direction="row" spacing={1}>
              <Button variant="contained" startIcon={<PlayCircleIcon />} onClick={run} disabled={running}>
                {running ? "Running..." : "Run Payroll"}
              </Button>
              <Button variant="outlined" onClick={downloadNEFT}>Download NEFT Advice</Button>
            </Stack>
          </Grid>
          {running && <Grid item xs={12}><LinearProgress /></Grid>}
        </Grid>
      </SectionCard>

      {result && (
        <Box mt={3}>
          <SectionCard title={`Results for ${result.month}`}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={3}>
                <Box><Typography variant="caption" color="text.secondary">Success</Typography><Typography variant="h5" color="success.main">{result.success}</Typography></Box>
                <Box><Typography variant="caption" color="text.secondary">Failed</Typography><Typography variant="h5" color="error.main">{result.failed}</Typography></Box>
              </Stack>
              {result.errors?.length > 0 && (
                <Alert severity="warning">
                  <Typography variant="subtitle2">Failed employees:</Typography>
                  {result.errors.map((e, i) => <Typography variant="caption" key={i} display="block">{e.employeeId}: {e.error}</Typography>)}
                </Alert>
              )}
            </Stack>
          </SectionCard>
        </Box>
      )}
    </Box>
  );
}
