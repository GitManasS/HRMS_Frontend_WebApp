import React, { useEffect, useState } from "react";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import NoteAltIcon from "@mui/icons-material/NoteAlt";
import AddIcon from "@mui/icons-material/Add";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, useConfirm } from "../ui";

export default function LeaveRequestsNew() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.leave.getLeaveRequest);
      setRows(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (err) {
      if (err.response?.status !== 404) toast.error(extractErrorMessage(err));
      setRows([]);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const cancel = async (row) => {
    const ok = await confirm({
      title: "Cancel leave request?",
      message: `${row.leaveType} from ${new Date(row.startDate).toLocaleDateString()}`,
      destructive: true,
      confirmText: "Cancel Leave",
    });
    if (!ok) return;
    try {
      await api.put(endpoints.leave.updateStatus(row._id), { status: "cancelled" });
      toast.success("Cancelled");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "leaveType", label: "Type", render: (r) => <Chip size="small" label={r.leaveType} variant="outlined" /> },
    { field: "startDate", label: "From", render: (r) => new Date(r.startDate).toLocaleDateString() },
    { field: "endDate", label: "To", render: (r) => new Date(r.endDate).toLocaleDateString() },
    { field: "totalDays", label: "Days", align: "right", render: (r) => (
      <Typography fontWeight={500}>{r.totalDays || 1}{r.halfDay ? " ½" : ""}</Typography>
    ) },
    { field: "reason", label: "Reason", wrap: true },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { field: "rejectionReason", label: "Remarks", render: (r) => r.rejectionReason || "—", wrap: true },
    {
      label: "Actions", sortable: false, exportable: false,
      render: (r) => r.status === "pending" ? (
        <Button size="small" color="error" onClick={(e) => { e.stopPropagation(); cancel(r); }}>Cancel</Button>
      ) : null,
    },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="My Leave Requests"
        subtitle="Track submitted leave requests and their status"
        icon={<NoteAltIcon />}
        actions={[
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => nav("/ApplyForLeave")}>Apply Leave</Button>,
        ]}
      />
      <DataTable
        rows={rows}
        columns={columns}
        loading={loading}
        filters={[{ key: "status", label: "Status", field: "status", options: ["pending", "approved", "rejected", "cancelled"].map((s) => ({ value: s, label: s })) }]}
        emptyTitle="No leave requests yet"
        emptyDescription="Apply for leave when you need time off"
        exportFilename="my-leaves.csv"
      />
    </Box>
  );
}
