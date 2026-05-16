import React, { useMemo, useState } from "react";
import {
  Box, Button, Chip, CircularProgress, Divider, Grid, IconButton, Stack, TextField, Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { PageHeader, SectionCard } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";

const EMPTY_EXPENSE = {
  date: "", description: "",
  lodging: "", boarding: "", food: "", conveyance: "", Material_Purchase: "", PO: "", Invoice: "", other: "",
  note: "", files: [],
};

const EXPENSE_FIELDS = [
  { key: "lodging", label: "Lodging" },
  { key: "boarding", label: "Boarding" },
  { key: "food", label: "Food" },
  { key: "conveyance", label: "Conveyance" },
  { key: "Material_Purchase", label: "Materials" },
  { key: "PO", label: "Purchase Order" },
  { key: "Invoice", label: "Invoice" },
  { key: "other", label: "Other" },
];

const rowTotal = (row) =>
  EXPENSE_FIELDS.reduce((sum, f) => sum + (parseFloat(row[f.key]) || 0), 0);

export default function ReimbursementFormNew() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    fromDate: "", toDate: "",
    managerName: "", department: "", location: "",
    employeeName: "", clientName: "", purpose: "",
    expenses: [{ ...EMPTY_EXPENSE }],
  });
  const [loading, setLoading] = useState(false);

  const grandTotal = useMemo(
    () => form.expenses.reduce((sum, e) => sum + rowTotal(e), 0),
    [form.expenses]
  );

  const updateField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const updateExpense = (idx, k, v) => {
    setForm((f) => {
      const expenses = [...f.expenses];
      expenses[idx] = { ...expenses[idx], [k]: v };
      return { ...f, expenses };
    });
  };
  const addRow = () => setForm((f) => ({ ...f, expenses: [...f.expenses, { ...EMPTY_EXPENSE }] }));
  const removeRow = (idx) => setForm((f) => ({ ...f, expenses: f.expenses.filter((_, i) => i !== idx) }));

  const [scanningIdx, setScanningIdx] = useState(null);
  const [scanProgress, setScanProgress] = useState(0);

  const applyReceiptToRow = (idx, r, file) => {
    setForm((f) => {
      const expenses = [...f.expenses];
      const exp = { ...expenses[idx] };
      if (r.date) exp.date = r.date;
      if (r.merchant) exp.description = exp.description || r.merchant;
      if (r.notes && !exp.note) exp.note = r.notes;
      if (r.category && EXPENSE_FIELDS.some((x) => x.key === r.category)) {
        exp[r.category] = String(r.total || 0);
      } else if (r.total) {
        exp.other = String(r.total);
      }
      exp.files = [...(exp.files || []), file];
      expenses[idx] = exp;
      return { ...f, expenses };
    });
  };

  const scanReceipt = async (idx, file) => {
    if (!file) return;
    setScanningIdx(idx);
    setScanProgress(0);
    try {
      // Try backend AI first (cheap + accurate)
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post(endpoints.ai.ocrReceipt, fd, { headers: { "Content-Type": "multipart/form-data" } });
      const r = res.data?.receipt || {};
      applyReceiptToRow(idx, r, file);
      toast.success(
        r.confidence === "low"
          ? "Scanned (AI) — please double-check the values."
          : `Scanned: ${r.merchant || "receipt"} · ₹${r.total || "?"}`
      );
    } catch (err) {
      // Fallback: client-side OCR via tesseract.js
      if (err.response?.status === 503) {
        try {
          toast.info("AI OCR unavailable — using on-device scanner (may be less accurate)…", { autoClose: 2500 });
          const { scanReceiptLocally } = await import("../../utils/localReceiptOcr");
          const r = await scanReceiptLocally(file, setScanProgress);
          applyReceiptToRow(idx, r, file);
          toast.success(
            r.total ? `Scanned locally: ₹${r.total}${r.merchant ? ` · ${r.merchant}` : ""}` : "Scanned — please review the fields",
          );
          return;
        } catch (e2) {
          toast.error("On-device scanner failed. Enter details manually.");
          return;
        }
      }
      const msg = err.response?.data?.msg || extractErrorMessage(err);
      toast.error(msg);
    } finally { setScanningIdx(null); setScanProgress(0); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.employeeName.trim()) return toast.error("Employee name is required");
    setLoading(true);
    try {
      const fd = new FormData();
      ["fromDate", "toDate", "managerName", "department", "location", "employeeName", "clientName", "purpose"].forEach((k) => {
        fd.append(k, form[k] || "");
      });
      form.expenses.forEach((exp, i) => {
        fd.append(`expenses[${i}][date]`, exp.date || "");
        fd.append(`expenses[${i}][description]`, exp.description || "");
        EXPENSE_FIELDS.forEach((f) => fd.append(`expenses[${i}][${f.key}]`, exp[f.key] || "0"));
        fd.append(`expenses[${i}][total]`, String(rowTotal(exp)));
        fd.append(`expenses[${i}][note]`, exp.note || "");
        (exp.files || []).forEach((file) => fd.append(`expenses[${i}][files][]`, file));
      });
      await api.post("/api/reimbursement/create", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Reimbursement submitted");
      nav("/my-reimbursements");
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  };

  return (
    <Box p={3}>
      <PageHeader
        title="New Reimbursement"
        subtitle="Submit expenses for approval and payment"
        icon={<ReceiptLongOutlinedIcon />}
        actions={[
          <Button key="mine" variant="outlined" onClick={() => nav("/my-reimbursements")}>
            My reimbursements
          </Button>,
        ]}
      />

      <Box component="form" onSubmit={submit}>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <SectionCard title="Request Details" subtitle="Who is claiming and why" accent="#6C50BF">
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Employee Name *" value={form.employeeName} onChange={updateField("employeeName")} required /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Manager Name" value={form.managerName} onChange={updateField("managerName")} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Department" value={form.department} onChange={updateField("department")} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Location" value={form.location} onChange={updateField("location")} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth type="date" label="From Date" InputLabelProps={{ shrink: true }} value={form.fromDate} onChange={updateField("fromDate")} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth type="date" label="To Date" InputLabelProps={{ shrink: true }} value={form.toDate} onChange={updateField("toDate")} inputProps={{ min: form.fromDate }} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Client Name (optional)" value={form.clientName} onChange={updateField("clientName")} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Purpose" value={form.purpose} onChange={updateField("purpose")} placeholder="Client visit, team offsite…" /></Grid>
              </Grid>
            </SectionCard>

            <Box mt={3}>
              <SectionCard
                title="Expense Items"
                subtitle={`${form.expenses.length} ${form.expenses.length === 1 ? "item" : "items"}`}
                accent="#39C645"
                actions={[
                  <Button key="add" variant="outlined" size="small" startIcon={<AddIcon />} onClick={addRow}>Add row</Button>,
                ]}
              >
                <Stack spacing={2}>
                  {form.expenses.map((exp, idx) => {
                    const total = rowTotal(exp);
                    return (
                      <Box key={idx} sx={{ p: 2, borderRadius: 3, border: "1px solid", borderColor: "divider", bgcolor: "background.default", position: "relative" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip size="small" label={`#${idx + 1}`} sx={{ bgcolor: "primary.main", color: "#fff", fontWeight: 700 }} />
                            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Expense entry</Typography>
                          </Stack>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Typography sx={{ fontSize: 13, fontWeight: 700, color: "primary.main" }}>₹{total.toFixed(2)}</Typography>
                            {form.expenses.length > 1 && (
                              <IconButton size="small" color="error" onClick={() => removeRow(idx)}>
                                <DeleteOutlineOutlinedIcon fontSize="small" />
                              </IconButton>
                            )}
                          </Stack>
                        </Stack>

                        <Grid container spacing={1.5}>
                          <Grid item xs={12} sm={4}><TextField fullWidth size="small" type="date" label="Date" InputLabelProps={{ shrink: true }} value={exp.date} onChange={(e) => updateExpense(idx, "date", e.target.value)} inputProps={{ max: new Date().toISOString().slice(0, 10) }} /></Grid>
                          <Grid item xs={12} sm={8}><TextField fullWidth size="small" label="Description" value={exp.description} onChange={(e) => updateExpense(idx, "description", e.target.value)} /></Grid>
                          {EXPENSE_FIELDS.map((f) => (
                            <Grid item xs={6} sm={3} key={f.key}>
                              <TextField
                                fullWidth size="small" type="number" label={f.label} value={exp[f.key]}
                                onChange={(e) => updateExpense(idx, f.key, e.target.value)}
                                inputProps={{ min: 0, step: "0.01" }}
                                placeholder="0"
                              />
                            </Grid>
                          ))}
                          <Grid item xs={12} sm={4}><TextField fullWidth size="small" label="Note" value={exp.note} onChange={(e) => updateExpense(idx, "note", e.target.value)} /></Grid>
                          <Grid item xs={6} sm={4}>
                            <Button
                              component="label" variant="outlined" fullWidth size="small"
                              startIcon={<CloudUploadOutlinedIcon />}
                              sx={{ height: 40, justifyContent: "flex-start" }}
                            >
                              {exp.files?.length > 0 ? `${exp.files.length} receipt(s)` : "Attach"}
                              <input type="file" hidden multiple accept="image/*,.pdf" onChange={(e) => updateExpense(idx, "files", [...(exp.files || []), ...Array.from(e.target.files || [])])} />
                            </Button>
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <Button
                              component="label" variant="contained" fullWidth size="small"
                              startIcon={scanningIdx === idx ? <CircularProgress size={14} color="inherit" /> : <AutoAwesomeOutlinedIcon />}
                              disabled={scanningIdx === idx}
                              sx={{
                                height: 40, justifyContent: "flex-start",
                                background: "linear-gradient(135deg, #6C50BF 0%, #A684E8 100%)",
                                "&:hover": { background: "linear-gradient(135deg, #5a3fa8 0%, #9b74e0 100%)" },
                              }}
                            >
                              {scanningIdx === idx ? (scanProgress > 0 ? `Scanning… ${scanProgress}%` : "Scanning…") : "Scan receipt"}
                              <input type="file" hidden accept="image/*" onChange={(e) => scanReceipt(idx, e.target.files?.[0])} />
                            </Button>
                          </Grid>
                        </Grid>
                      </Box>
                    );
                  })}
                </Stack>
              </SectionCard>
            </Box>
          </Grid>

          <Grid item xs={12} lg={4}>
            <Box sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}>
              <SectionCard title="Summary" accent="#F9BC06">
                <Stack spacing={1.5}>
                  {EXPENSE_FIELDS.map((f) => {
                    const sum = form.expenses.reduce((s, e) => s + (parseFloat(e[f.key]) || 0), 0);
                    if (!sum) return null;
                    return (
                      <Stack key={f.key} direction="row" justifyContent="space-between">
                        <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{f.label}</Typography>
                        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>₹{sum.toFixed(2)}</Typography>
                      </Stack>
                    );
                  })}
                  <Divider />
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Grand Total</Typography>
                    <Typography sx={{ fontSize: 22, fontWeight: 800, color: "primary.main" }}>₹{grandTotal.toFixed(2)}</Typography>
                  </Stack>
                  <Button
                    type="submit" variant="contained" size="large" fullWidth
                    disabled={loading || grandTotal === 0 || !form.employeeName}
                    startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SendOutlinedIcon />}
                    sx={{ py: 1.25, mt: 1 }}
                  >
                    {loading ? "Submitting…" : "Submit Request"}
                  </Button>
                  <Typography sx={{ fontSize: 11, color: "text.secondary", textAlign: "center" }}>
                    Your manager will be notified for approval.
                  </Typography>
                </Stack>
              </SectionCard>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
