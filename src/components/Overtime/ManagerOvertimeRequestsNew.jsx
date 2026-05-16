import React, { useEffect, useState } from "react";
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, Money, useConfirm } from "../ui";

export default function ManagerOvertimeRequestsNew() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(null);
  const [remark, setRemark] = useState("");
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.overtime.managerRequests);
      setRows(res.data?.overtimeRequests || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const decide = async (row, status) => {
    const ok = await confirm({
      title: status === "approved" ? "Approve overtime?" : "Reject overtime?",
      message: `${row.employee?.name} — ${row.totalHours}h on ${new Date(row.workDate).toLocaleDateString()} — ${row.computedPay ? `₹${row.computedPay}` : ""}`,
      destructive: status === "rejected",
      confirmText: status.charAt(0).toUpperCase() + status.slice(1),
    });
    if (!ok) return;
    try {
      await api.put(endpoints.overtime.updateStatus(row._id), { status, managerRemark: remark });
      toast.success(`Overtime ${status}`);
      setDialog(null); setRemark("");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "employee.name", label: "Employee", render: (r) => <Box><Typography fontWeight={500}>{r.employee?.name}</Typography><Typography variant="caption" color="text.secondary">{r.employee?.employeeid}</Typography></Box> },
    { field: "workDate", label: "Date", render: (r) => new Date(r.workDate).toLocaleDateString() },
    { field: "startTime", label: "Time", render: (r) => `${r.startTime}–${r.endTime}` },
    { field: "totalHours", label: "Hours", align: "right" },
    { field: "dayType", label: "Day", render: (r) => <Chip size="small" label={r.dayType || "weekday"} variant="outlined" /> },
    { field: "multiplier", label: "×", align: "right", render: (r) => `${r.multiplier || 1.5}×` },
    { field: "computedPay", label: "Pay", align: "right", render: (r) => <Money amount={r.computedPay || 0} digits={0} /> },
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
      <PageHeader title="Overtime Approvals" subtitle="Review and decide on team overtime requests" icon={<AccessTimeIcon />} />

      <DataTable
        rows={rows}
        columns={columns}
        loading={loading}
        filters={[
          { key: "status", label: "Status", field: "status", options: ["pending", "approved", "rejected"].map((s) => ({ value: s, label: s })) },
          { key: "dayType", label: "Day", field: "dayType", options: ["weekday", "weekend", "holiday"].map((s) => ({ value: s, label: s })) },
        ]}
        emptyTitle="No overtime requests"
        exportFilename="team-overtime.csv"
      />

      <Dialog open={!!dialog} onClose={() => setDialog(null)} fullWidth maxWidth="sm">
        <DialogTitle>{dialog?.action === "approved" ? "Approve" : "Reject"} Overtime</DialogTitle>
        <DialogContent>
          <Typography variant="body2" mb={2}>
            {dialog?.row?.employee?.name} — {dialog?.row?.totalHours}h on {dialog?.row ? new Date(dialog.row.workDate).toLocaleDateString() : ""}
          </Typography>
          <TextField fullWidth size="small" multiline rows={3} label="Remark (optional)" value={remark} onChange={(e) => setRemark(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setDialog(null); setRemark(""); }}>Cancel</Button>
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
