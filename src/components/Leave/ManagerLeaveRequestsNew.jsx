import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography, Chip } from "@mui/material";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, useConfirm } from "../ui";

export default function ManagerLeaveRequestsNew() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(null);
  const [reason, setReason] = useState("");
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.leave.managerRequests);
      const data = res.data?.leaveRequests || res.data?.data || res.data || [];
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.response?.status !== 404) toast.error(extractErrorMessage(err));
      setRows([]);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const decide = async (row, status) => {
    const ok = await confirm({
      title: status === "approved" ? "Approve leave?" : "Reject leave?",
      message: `${row.employee?.name} — ${row.totalDays || 1} day(s) of ${row.leaveType}`,
      destructive: status === "rejected",
      confirmText: status.charAt(0).toUpperCase() + status.slice(1),
    });
    if (!ok) return;
    try {
      await api.put(endpoints.leave.updateStatus(row._id), { status, rejectionReason: reason });
      toast.success(`Leave ${status}`);
      setDialog(null); setReason("");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "employee.name", label: "Employee", render: (r) => <Box><Typography fontWeight={500}>{r.employee?.name}</Typography><Typography variant="caption" color="text.secondary">{r.employee?.employeeid}</Typography></Box> },
    { field: "leaveType", label: "Type", render: (r) => <Chip size="small" label={r.leaveType} variant="outlined" /> },
    { field: "startDate", label: "From", render: (r) => new Date(r.startDate).toLocaleDateString() },
    { field: "endDate", label: "To", render: (r) => new Date(r.endDate).toLocaleDateString() },
    { field: "totalDays", label: "Days", align: "right", render: (r) => (
      <Typography fontWeight={500}>{r.totalDays || 1}{r.halfDay ? ` (½${r.halfDaySlot ? ` ${r.halfDaySlot}` : ""})` : ""}</Typography>
    ) },
    { field: "reason", label: "Reason", wrap: true },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    {
      label: "Actions", sortable: false, exportable: false,
      render: (r) => r.status === "pending" ? (
        <Stack direction="row" spacing={0.5}>
          <Button size="small" variant="contained" onClick={(e) => { e.stopPropagation(); setDialog({ row: r, action: "approved" }); }}>Approve</Button>
          <Button size="small" color="error" onClick={(e) => { e.stopPropagation(); setDialog({ row: r, action: "rejected" }); }}>Reject</Button>
        </Stack>
      ) : null,
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Leave Approvals" subtitle="Review and decide on team leave requests" icon={<BeachAccessIcon />} />

      <DataTable
        rows={rows}
        columns={columns}
        loading={loading}
        filters={[
          { key: "status", label: "Status", field: "status", options: ["pending", "approved", "rejected", "cancelled"].map((s) => ({ value: s, label: s })) },
          { key: "type", label: "Type", field: "leaveType", options: ["sick", "casual", "earned", "other"].map((s) => ({ value: s, label: s })) },
        ]}
        emptyTitle="No leave requests"
        exportFilename="team-leaves.csv"
      />

      <Dialog open={!!dialog} onClose={() => { setDialog(null); setReason(""); }} fullWidth maxWidth="sm">
        <DialogTitle>{dialog?.action === "approved" ? "Approve" : "Reject"} Leave</DialogTitle>
        <DialogContent>
          <Typography variant="body2" mb={2}>
            {dialog?.row?.employee?.name} — {dialog?.row?.totalDays || 1} day(s) {dialog?.row?.leaveType}
          </Typography>
          {dialog?.action === "rejected" && (
            <TextField fullWidth size="small" multiline rows={3} label="Reason for rejection" value={reason} onChange={(e) => setReason(e.target.value)} />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setDialog(null); setReason(""); }}>Cancel</Button>
          <Button
            variant="contained"
            color={dialog?.action === "approved" ? "primary" : "error"}
            onClick={() => decide(dialog.row, dialog.action)}
          >
            {dialog?.action === "approved" ? "Approve" : "Reject"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
