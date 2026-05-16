import React, { useEffect, useState } from "react";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, Money } from "../ui";
import { useAuth } from "../../context/AuthContext";

export default function ReimbursementListNew() {
  const { hasRole } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.reimbursement.list);
      setRows(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); setRows([]); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const columns = [
    { field: "employeeName", label: "Employee", render: (r) => r.employeeName || r.employeeId || "—" },
    { field: "createdAt", label: "Submitted", render: (r) => new Date(r.createdAt).toLocaleDateString() },
    {
      field: "expenses", label: "Items",
      render: (r) => <Chip size="small" label={`${(r.expenses || []).length} item(s)`} variant="outlined" />,
    },
    { field: "totalAmount", label: "Total", align: "right", render: (r) => <Money amount={r.totalAmount || 0} digits={0} bold /> },
    { field: "managerName", label: "Manager", render: (r) => r.managerName || "—" },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status || "pending"} /> },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="Reimbursements"
        subtitle={hasRole("admin", "hr", "manager") ? "Review and process reimbursement claims" : "Your reimbursement claims"}
        icon={<ReceiptLongIcon />}
        actions={[
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => nav("/ReimbursementForm")}>New Claim</Button>,
        ]}
      />

      <DataTable
        rows={rows}
        columns={columns}
        loading={loading}
        onRowClick={(r) => nav(`/ReimbursementDetail?id=${r._id}`)}
        filters={[{
          key: "status", label: "Status", field: "status",
          options: ["pending", "approved", "rejected", "paid"].map((s) => ({ value: s, label: s })),
        }]}
        emptyTitle="No reimbursements"
        emptyDescription="Submit a claim for business expenses"
        exportFilename="reimbursements.csv"
        defaultSort={{ field: "createdAt", direction: "desc" }}
      />
    </Box>
  );
}
