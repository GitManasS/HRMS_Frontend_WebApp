import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Grid, TextField, Typography, Button, Switch, FormControlLabel, MenuItem, Divider, Paper, Stack } from "@mui/material";
import { toast } from "react-toastify";
import { apiGet, apiPut } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";

export default function PayrollConfig() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiGet(endpoints.payroll.config);
        setConfig(res.data);
      } catch (err) {
        toast.error(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const updateField = (path, value) => {
    setConfig((prev) => {
      const next = { ...prev };
      const keys = path.split(".");
      let cur = next;
      for (let i = 0; i < keys.length - 1; i++) {
        cur[keys[i]] = { ...cur[keys[i]] };
        cur = cur[keys[i]];
      }
      cur[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await apiPut(endpoints.payroll.config, config);
      setConfig(res.data);
      toast.success("Payroll config saved");
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Box p={4}>Loading...</Box>;
  if (!config) return <Box p={4}>No config found</Box>;

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>Payroll Configuration</Typography>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth label="Financial Year" value={config.financialYear || ""} onChange={(e) => updateField("financialYear", e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField select fullWidth label="Tax Regime" value={config.regime || "new"} onChange={(e) => updateField("regime", e.target.value)}>
                <MenuItem value="new">New Regime</MenuItem>
                <MenuItem value="old">Old Regime</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth type="number" label="Standard Deduction" value={config.standardDeduction || 0} onChange={(e) => updateField("standardDeduction", Number(e.target.value))} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth type="number" label="Working Days / Month" value={config.workingDaysPerMonth || 22} onChange={(e) => updateField("workingDaysPerMonth", Number(e.target.value))} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth type="number" label="Cess Rate" inputProps={{ step: 0.01 }} value={config.cess || 0.04} onChange={(e) => updateField("cess", Number(e.target.value))} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6">Provident Fund</Typography>
        <Divider sx={{ my: 1 }} />
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <FormControlLabel control={<Switch checked={config.pf?.enabled ?? true} onChange={(e) => updateField("pf.enabled", e.target.checked)} />} label="Enabled" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth type="number" inputProps={{ step: 0.01 }} label="Employee Rate" value={config.pf?.employeeRate ?? 0.12} onChange={(e) => updateField("pf.employeeRate", Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth type="number" inputProps={{ step: 0.01 }} label="Employer Rate" value={config.pf?.employerRate ?? 0.12} onChange={(e) => updateField("pf.employerRate", Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth type="number" label="Salary Cap" value={config.pf?.salaryCap ?? 15000} onChange={(e) => updateField("pf.salaryCap", Number(e.target.value))} />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6">ESI</Typography>
        <Divider sx={{ my: 1 }} />
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <FormControlLabel control={<Switch checked={config.esi?.enabled ?? true} onChange={(e) => updateField("esi.enabled", e.target.checked)} />} label="Enabled" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth type="number" inputProps={{ step: 0.0001 }} label="Employee Rate" value={config.esi?.employeeRate ?? 0.0075} onChange={(e) => updateField("esi.employeeRate", Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth type="number" inputProps={{ step: 0.0001 }} label="Employer Rate" value={config.esi?.employerRate ?? 0.0325} onChange={(e) => updateField("esi.employerRate", Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth type="number" label="Wage Ceiling" value={config.esi?.wageCeiling ?? 21000} onChange={(e) => updateField("esi.wageCeiling", Number(e.target.value))} />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6">Professional Tax</Typography>
        <Divider sx={{ my: 1 }} />
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <FormControlLabel control={<Switch checked={config.professionalTax?.enabled ?? true} onChange={(e) => updateField("professionalTax.enabled", e.target.checked)} />} label="Enabled" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth type="number" label="Standard Amount" value={config.professionalTax?.amountPerMonth ?? 200} onChange={(e) => updateField("professionalTax.amountPerMonth", Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth type="number" label="Below Threshold" value={config.professionalTax?.belowThresholdAmount ?? 150} onChange={(e) => updateField("professionalTax.belowThresholdAmount", Number(e.target.value))} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth type="number" label="Threshold Salary" value={config.professionalTax?.thresholdMonthlySalary ?? 15000} onChange={(e) => updateField("professionalTax.thresholdMonthlySalary", Number(e.target.value))} />
          </Grid>
        </Grid>
      </Paper>

      <Stack direction="row" spacing={2}>
        <Button variant="contained" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Configuration"}</Button>
      </Stack>
    </Box>
  );
}
