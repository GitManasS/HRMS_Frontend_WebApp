import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Button, Card, CardContent, Chip, Divider, Grid, MenuItem, Paper, Select, Stack, Table, TableBody, TableCell, TableHead, TableRow, Tab, Tabs, TextField, Typography } from "@mui/material";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";

function currency(n) { return `₹${(Number(n) || 0).toLocaleString("en-IN")}`; }

export default function OffboardingDetail() {
  const { id } = useParams();
  const [doc, setDoc] = useState(null);
  const [tab, setTab] = useState(0);
  const [interview, setInterview] = useState({ reasonForLeaving: "", overallExperience: 3, managerFeedback: "", suggestions: "" });
  const [fnfForm, setFnfForm] = useState({ noticePeriodServed: 0, leaveEncashmentDays: 0, bonus: 0, tdsDeduction: 0, otherDeductions: 0, status: "draft" });

  const load = async () => {
    try {
      const res = await api.get(`/api/offboarding/${id}`);
      setDoc(res.data.data);
      if (res.data.data?.exitInterview) setInterview(res.data.data.exitInterview);
      if (res.data.data?.fnf) setFnfForm({ ...fnfForm, ...res.data.data.fnf });
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };
  useEffect(() => { load(); }, [id]);

  const updateClearance = async (itemId, status, remarks) => {
    try {
      const res = await api.patch(`/api/offboarding/${id}/clearance/${itemId}`, { status, remarks });
      setDoc(res.data.data);
      toast.success("Updated");
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const saveInterview = async () => {
    try {
      const res = await api.post(`/api/offboarding/${id}/exit-interview`, interview);
      setDoc(res.data.data);
      toast.success("Exit interview saved");
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const computeFnf = async () => {
    try {
      const res = await api.post(`/api/offboarding/${id}/fnf`, fnfForm);
      setDoc(res.data.data);
      toast.success("F&F calculated");
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  if (!doc) return <Box p={4}>Loading...</Box>;

  return (
    <Box p={3}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h5">{doc.employeeName} ({doc.employeeId})</Typography>
            <Typography color="text.secondary">Resigned: {new Date(doc.resignationDate).toLocaleDateString()}</Typography>
          </Box>
          <Chip label={doc.status} />
        </Stack>
      </Paper>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Clearance" />
        <Tab label="Exit Interview" />
        <Tab label="Full & Final" />
      </Tabs>

      {tab === 0 && (
        <Paper>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Department</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {doc.clearanceItems.map((c) => (
                <TableRow key={c._id}>
                  <TableCell>{c.department}</TableCell>
                  <TableCell>{c.description}</TableCell>
                  <TableCell>
                    <Select size="small" value={c.status} onChange={(e) => updateClearance(c._id, e.target.value, c.remarks)}>
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="cleared">Cleared</MenuItem>
                      <MenuItem value="rejected">Rejected</MenuItem>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <TextField size="small" value={c.remarks || ""} onChange={(e) => updateClearance(c._id, c.status, e.target.value)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      {tab === 1 && (
        <Card>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}><TextField fullWidth label="Reason for Leaving" value={interview.reasonForLeaving || ""} onChange={(e) => setInterview({ ...interview, reasonForLeaving: e.target.value })} /></Grid>
              <Grid item xs={12} sm={4}><TextField fullWidth type="number" label="Overall Experience (1-5)" inputProps={{ min: 1, max: 5 }} value={interview.overallExperience || 3} onChange={(e) => setInterview({ ...interview, overallExperience: Number(e.target.value) })} /></Grid>
              <Grid item xs={12}><TextField fullWidth multiline rows={3} label="Manager Feedback" value={interview.managerFeedback || ""} onChange={(e) => setInterview({ ...interview, managerFeedback: e.target.value })} /></Grid>
              <Grid item xs={12}><TextField fullWidth multiline rows={3} label="Suggestions" value={interview.suggestions || ""} onChange={(e) => setInterview({ ...interview, suggestions: e.target.value })} /></Grid>
            </Grid>
            <Box mt={2}><Button variant="contained" onClick={saveInterview}>Save Interview</Button></Box>
          </CardContent>
        </Card>
      )}

      {tab === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Full & Final Settlement</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={3}><TextField fullWidth type="number" label="Notice Days Served" value={fnfForm.noticePeriodServed} onChange={(e) => setFnfForm({ ...fnfForm, noticePeriodServed: Number(e.target.value) })} /></Grid>
              <Grid item xs={12} sm={3}><TextField fullWidth type="number" label="Leave Encashment Days" value={fnfForm.leaveEncashmentDays} onChange={(e) => setFnfForm({ ...fnfForm, leaveEncashmentDays: Number(e.target.value) })} /></Grid>
              <Grid item xs={12} sm={3}><TextField fullWidth type="number" label="Bonus" value={fnfForm.bonus} onChange={(e) => setFnfForm({ ...fnfForm, bonus: Number(e.target.value) })} /></Grid>
              <Grid item xs={12} sm={3}><TextField fullWidth type="number" label="TDS Deduction" value={fnfForm.tdsDeduction} onChange={(e) => setFnfForm({ ...fnfForm, tdsDeduction: Number(e.target.value) })} /></Grid>
              <Grid item xs={12} sm={3}><TextField fullWidth type="number" label="Other Deductions" value={fnfForm.otherDeductions} onChange={(e) => setFnfForm({ ...fnfForm, otherDeductions: Number(e.target.value) })} /></Grid>
              <Grid item xs={12} sm={3}>
                <TextField select fullWidth label="F&F Status" value={fnfForm.status} onChange={(e) => setFnfForm({ ...fnfForm, status: e.target.value })}>
                  <MenuItem value="draft">Draft</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="paid">Paid (completes offboarding)</MenuItem>
                </TextField>
              </Grid>
            </Grid>
            <Box mt={2}><Button variant="contained" onClick={computeFnf}>Compute / Save F&F</Button></Box>
            {doc.fnf && (
              <Box mt={3}>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="subtitle1">Summary</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}><Typography variant="caption">Pending Salary</Typography><Typography>{currency(doc.fnf.pendingSalary)}</Typography></Grid>
                  <Grid item xs={6} sm={3}><Typography variant="caption">Reimbursements</Typography><Typography>{currency(doc.fnf.reimbursements)}</Typography></Grid>
                  <Grid item xs={6} sm={3}><Typography variant="caption">Gratuity</Typography><Typography>{currency(doc.fnf.gratuityAmount)}</Typography></Grid>
                  <Grid item xs={6} sm={3}><Typography variant="caption">Notice Recovery</Typography><Typography>{currency(doc.fnf.noticeRecovery)}</Typography></Grid>
                  <Grid item xs={12}><Typography variant="h5" color="primary">Total Payable: {currency(doc.fnf.totalPayable)}</Typography></Grid>
                </Grid>
              </Box>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
