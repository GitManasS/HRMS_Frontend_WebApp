import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Chip, Divider, Grid, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { toast } from "react-toastify";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";

function currency(n) {
  return `₹${(Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export default function MyPayslips() {
  const [payslips, setPayslips] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiGet(endpoints.payroll.myPayslips);
        setPayslips(res.data || []);
        if (res.data?.[0]) setSelected(res.data[0]);
      } catch (err) {
        toast.error(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>My Payslips</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Paper>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Month</TableCell>
                  <TableCell align="right">Net</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={2}>Loading...</TableCell></TableRow>
                ) : payslips.length === 0 ? (
                  <TableRow><TableCell colSpan={2}>No payslips available</TableCell></TableRow>
                ) : (
                  payslips.map((p) => (
                    <TableRow key={p._id} hover selected={selected?._id === p._id} onClick={() => setSelected(p)} sx={{ cursor: "pointer" }}>
                      <TableCell>{p.month}</TableCell>
                      <TableCell align="right">{currency(p.netSalary)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
        <Grid item xs={12} md={8}>
          {selected ? (
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h5">{selected.month}</Typography>
                  <Chip label={selected.locked ? "Locked" : "Generated"} color={selected.locked ? "success" : "default"} />
                </Stack>
                <Typography color="text.secondary">{selected.employeeName}</Typography>
                <Divider sx={{ my: 2 }} />
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>Earnings</Typography>
                    <Table size="small">
                      <TableBody>
                        {(selected.earnings || []).map((e, i) => (
                          <TableRow key={i}>
                            <TableCell>{e.label}</TableCell>
                            <TableCell align="right">{currency(e.amount)}</TableCell>
                          </TableRow>
                        ))}
                        <TableRow>
                          <TableCell><strong>Gross</strong></TableCell>
                          <TableCell align="right"><strong>{currency(selected.grossSalary)}</strong></TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>Deductions</Typography>
                    <Table size="small">
                      <TableBody>
                        {(selected.deductions || []).map((d, i) => (
                          <TableRow key={i}>
                            <TableCell>{d.label}</TableCell>
                            <TableCell align="right">{currency(d.amount)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Grid>
                </Grid>
                <Divider sx={{ my: 2 }} />
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h6">Net Pay</Typography>
                  <Typography variant="h5" color="primary">{currency(selected.netSalary)}</Typography>
                </Stack>
                <Stack direction="row" spacing={1} mt={2} justifyContent="flex-end">
                  <a
                    href={`/api/payroll/payslips/${selected._id}/html`}
                    target="_blank" rel="noreferrer"
                    style={{ textDecoration: "none" }}
                  >
                    <button style={{ padding: "6px 16px", cursor: "pointer", border: "1px solid #1E40AF", background: "#1E40AF", color: "#fff", borderRadius: 6 }}>
                      View / Print Payslip
                    </button>
                  </a>
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <Card><CardContent>Select a payslip to view details</CardContent></Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
