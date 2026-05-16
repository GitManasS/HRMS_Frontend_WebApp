import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from "@mui/material";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, Money } from "../ui";

export default function TravelApprovals() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(null);
  const [status, setStatus] = useState("manager_approved");
  const [remarks, setRemarks] = useState("");
  const [advance, setAdvance] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/travel-expense/travel/team");
      setRows(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const approve = async () => {
    try {
      await api.patch(`/api/travel-expense/travel/${dialog._id}/approve`, { status, remarks, advanceAmount: advance });
      toast.success("Decision recorded");
      setDialog(null); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "employeeName", label: "Employee", render: (r) => `${r.employeeName} (${r.employeeId})` },
    { field: "purpose", label: "Purpose", wrap: true },
    { field: "legs", label: "Route", render: (r) => r.legs?.map((l) => `${l.fromCity}→${l.toCity}`).join("; ") },
    { field: "estimatedBudget", label: "Budget", align: "right", render: (r) => <Money amount={r.estimatedBudget} digits={0} /> },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    {
      label: "Action", sortable: false, exportable: false,
      render: (r) => ["submitted", "manager_approved"].includes(r.status)
        ? <Button size="small" variant="outlined" onClick={(e) => { e.stopPropagation(); setDialog(r); setAdvance(r.advanceRequested || 0); }}>Decide</Button>
        : null,
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Travel Approvals" subtitle="Review and approve team travel requests" icon={<FlightTakeoffIcon />} />
      <DataTable rows={rows} columns={columns} loading={loading}
        filters={[{ key: "status", label: "Status", field: "status", options: ["submitted", "manager_approved", "hr_approved", "rejected"].map((s) => ({ value: s, label: s })) }]}
        emptyTitle="No pending travel requests" exportFilename="travel-approvals.csv" />

      <Dialog open={!!dialog} onClose={() => setDialog(null)} fullWidth maxWidth="sm">
        <DialogTitle>Travel Approval</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField select size="small" fullWidth label="Decision" value={status} onChange={(e) => setStatus(e.target.value)}>
              <MenuItem value="manager_approved">Manager Approve</MenuItem>
              <MenuItem value="hr_approved">HR Approve + Release Advance</MenuItem>
              <MenuItem value="rejected">Reject</MenuItem>
            </TextField>
            {status === "hr_approved" && (
              <TextField size="small" fullWidth type="number" label="Advance Amount (₹)" value={advance} onChange={(e) => setAdvance(Number(e.target.value))} />
            )}
            <TextField size="small" fullWidth multiline rows={3} label="Remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(null)}>Cancel</Button>
          <Button variant="contained" onClick={approve}>Save Decision</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
