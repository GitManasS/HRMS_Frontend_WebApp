import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import PaymentsIcon from "@mui/icons-material/Payments";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, Money, useConfirm } from "../ui";

export default function LoanManagement() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const confirm = useConfirm();
  const [form, setForm] = useState({ employeeId: "", principal: "", tenureMonths: 12, interestRate: 0, type: "loan", purpose: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = (await api.get(endpoints.payroll.loans)).data;
      setLoans(res.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.employeeId || !form.principal) return toast.error("Employee ID and principal required");
    try {
      await api.post(endpoints.payroll.loans, form);
      toast.success("Loan request created");
      setOpenDialog(false);
      setForm({ employeeId: "", principal: "", tenureMonths: 12, interestRate: 0, type: "loan", purpose: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const updateStatus = async (row, status) => {
    const ok = await confirm({
      title: status === "rejected" ? "Reject loan?" : `Mark as ${status}?`,
      message: `${row.employeeId} — ${row.type} of ₹${row.principal.toLocaleString()}`,
      destructive: status === "rejected",
      confirmText: status === "rejected" ? "Reject" : "Confirm",
    });
    if (!ok) return;
    try {
      await api.patch(endpoints.payroll.loanById(row._id), { status });
      toast.success(`Marked as ${status}`);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "employeeId", label: "Employee" },
    { field: "type", label: "Type", render: (r) => r.type === "loan" ? "Loan" : "Advance" },
    { field: "principal", label: "Principal", align: "right", render: (r) => <Money amount={r.principal} digits={0} /> },
    { field: "emi", label: "EMI", align: "right", render: (r) => <Money amount={r.emi} digits={0} /> },
    { field: "outstanding", label: "Outstanding", align: "right", render: (r) => <Money amount={r.outstanding} digits={0} /> },
    { field: "tenureMonths", label: "Tenure", render: (r) => `${r.tenureMonths} mo` },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    {
      label: "Actions",
      sortable: false,
      exportable: false,
      render: (r) => (
        <Stack direction="row" spacing={0.5}>
          {r.status === "requested" && (<>
            <Button size="small" variant="contained" onClick={(e) => { e.stopPropagation(); updateStatus(r, "approved"); }}>Approve</Button>
            <Button size="small" color="error" onClick={(e) => { e.stopPropagation(); updateStatus(r, "rejected"); }}>Reject</Button>
          </>)}
          {r.status === "approved" && (
            <Button size="small" variant="contained" onClick={(e) => { e.stopPropagation(); updateStatus(r, "active"); }}>Activate</Button>
          )}
        </Stack>
      ),
    },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="Loans & Advances"
        subtitle="Manage employee loan and salary advance requests"
        icon={<PaymentsIcon />}
        actions={[
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)}>New Loan / Advance</Button>,
        ]}
      />

      <DataTable
        rows={loans}
        columns={columns}
        loading={loading}
        filters={[{
          key: "status", label: "Status", field: "status",
          options: ["requested", "approved", "active", "completed", "rejected", "cancelled"].map((s) => ({ value: s, label: s })),
        }]}
        emptyTitle="No loans yet"
        emptyDescription="Create a loan or advance to get started"
        emptyCTA={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)}>New Loan</Button>}
        exportFilename="loans.csv"
        defaultSort={{ field: "createdAt", direction: "desc" }}
      />

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Loan / Advance</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" label="Employee ID" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth size="small" label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <MenuItem value="loan">Loan</MenuItem>
                <MenuItem value="advance">Advance</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" type="number" label="Principal Amount" value={form.principal} onChange={(e) => setForm({ ...form, principal: Number(e.target.value) })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" type="number" label="Tenure (months)" value={form.tenureMonths} onChange={(e) => setForm({ ...form, tenureMonths: Number(e.target.value) })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth size="small" type="number" inputProps={{ step: 0.01 }} label="Interest Rate (% p.a.)" value={form.interestRate} onChange={(e) => setForm({ ...form, interestRate: Number(e.target.value) })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
