import React, { useState } from "react";
import { Box, Button, Card, CardContent, Divider, Grid, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { toast } from "react-toastify";
import { apiPost } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";

function currency(n) {
  return `₹${(Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export default function PayrollRun() {
  const [employeeId, setEmployeeId] = useState("");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [paidLeaves, setPaidLeaves] = useState(0);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePreview = async () => {
    if (!employeeId || !month) return toast.error("Employee ID and month required");
    setLoading(true);
    try {
      const res = await apiPost(endpoints.payroll.calculate, { employeeId, month });
      setPreview(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!preview) return;
    try {
      const res = await apiPost(endpoints.payroll.generatePayslip, { employeeId, month, paidLeaves });
      toast.success("Payslip generated");
      setPreview(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>Run Payroll</Typography>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="end">
            <Grid item xs={12} sm={3}>
              <TextField fullWidth label="Employee ID" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField fullWidth type="month" label="Pay Month" InputLabelProps={{ shrink: true }} value={month} onChange={(e) => setMonth(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField fullWidth type="number" label="Paid Leaves" value={paidLeaves} onChange={(e) => setPaidLeaves(Number(e.target.value))} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Stack direction="row" spacing={1}>
                <Button variant="outlined" onClick={handlePreview} disabled={loading}>Preview</Button>
                <Button variant="contained" onClick={handleGenerate} disabled={!preview}>Generate</Button>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {preview && (
        <Paper sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Payslip Preview — {preview.month}</Typography>
            <Typography variant="h5" color="primary">{currency(preview.netSalary)}</Typography>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>Earnings</Typography>
              <Table size="small">
                <TableBody>
                  {(preview.earnings || []).map((e, i) => (
                    <TableRow key={i}>
                      <TableCell>{e.label}</TableCell>
                      <TableCell align="right">{currency(e.amount)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell><strong>Gross Salary</strong></TableCell>
                    <TableCell align="right"><strong>{currency(preview.grossSalary)}</strong></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>Deductions</Typography>
              <Table size="small">
                <TableBody>
                  {(preview.deductions || []).map((d, i) => (
                    <TableRow key={i}>
                      <TableCell>{d.label}{d.statutory && " *"}</TableCell>
                      <TableCell align="right">{currency(d.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Typography variant="caption" color="text.secondary">* statutory</Typography>
            </Grid>
          </Grid>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}><Typography variant="caption">Working Days</Typography><Typography>{preview.workingDays}</Typography></Grid>
            <Grid item xs={6} sm={3}><Typography variant="caption">Present</Typography><Typography>{preview.presentDays}</Typography></Grid>
            <Grid item xs={6} sm={3}><Typography variant="caption">LOP Days</Typography><Typography>{preview.lopDays}</Typography></Grid>
            <Grid item xs={6} sm={3}><Typography variant="caption">Regime</Typography><Typography>{preview.regime}</Typography></Grid>
            <Grid item xs={6} sm={3}><Typography variant="caption">Annual Taxable</Typography><Typography>{currency(preview.annualTaxableIncome)}</Typography></Grid>
            <Grid item xs={6} sm={3}><Typography variant="caption">Annual Tax</Typography><Typography>{currency(preview.annualTaxLiability)}</Typography></Grid>
          </Grid>
        </Paper>
      )}
    </Box>
  );
}
