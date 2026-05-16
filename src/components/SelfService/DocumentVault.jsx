import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import FolderIcon from "@mui/icons-material/Folder";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { toast } from "react-toastify";
import { apiGet, apiPost, apiDelete } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, DataTable, StatusChip, useConfirm } from "../ui";
import { useAuth } from "../../context/AuthContext";

const CATEGORIES = ["identity", "education", "employment", "payroll", "policy", "contract", "letter", "medical", "tax", "bank", "other"];
const SENSITIVE_CATEGORIES = ["identity", "education", "tax", "bank", "contract"];

const verificationChip = (status) => {
  if (!status || status === "not_required") return null;
  const map = {
    pending: { label: "Awaiting HR review", color: "warning", icon: <HourglassEmptyIcon /> },
    verified: { label: "Verified", color: "success", icon: <CheckCircleIcon /> },
    rejected: { label: "Rejected", color: "error", icon: <CancelIcon /> },
  };
  const cfg = map[status];
  if (!cfg) return null;
  return <Chip size="small" label={cfg.label} color={cfg.color} icon={cfg.icon} />;
};

const expiryChip = (expiresAt) => {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt) - new Date();
  const days = Math.ceil(diff / 86400000);
  if (days < 0) return <Chip size="small" label={`Expired ${-days}d ago`} color="error" icon={<WarningAmberIcon />} />;
  if (days < 30) return <Chip size="small" label={`Expires in ${days}d`} color="warning" icon={<WarningAmberIcon />} />;
  return <Chip size="small" label={`Expires ${new Date(expiresAt).toLocaleDateString()}`} variant="outlined" />;
};

export default function DocumentVault() {
  const { hasRole } = useAuth();
  const isHR = hasRole && hasRole("admin", "hr");
  const [tab, setTab] = useState(0);
  const [docs, setDocs] = useState([]);
  const [pendingVerification, setPendingVerification] = useState([]);
  const [expiring, setExpiring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [verifyNotes, setVerifyNotes] = useState("");
  const confirm = useConfirm();
  const [form, setForm] = useState({ name: "", category: "other", fileUrl: "", description: "", expiresAt: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiGet(endpoints.selfService.documents);
      setDocs(res.data || []);
      if (isHR) {
        const [pv, exp] = await Promise.all([
          apiGet(endpoints.selfService.documentsPendingVerification).catch(() => ({ data: [] })),
          apiGet(`${endpoints.selfService.documentsExpiring}?days=30`).catch(() => ({ data: [] })),
        ]);
        setPendingVerification(pv.data || []);
        setExpiring(exp.data || []);
      }
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!form.name || !form.fileUrl) return toast.error("Name and file URL required");
    try {
      const payload = { ...form };
      if (!payload.expiresAt) delete payload.expiresAt;
      await apiPost(endpoints.selfService.documents, payload);
      if (SENSITIVE_CATEGORIES.includes(form.category)) {
        toast.info("Uploaded — HR will review and verify this document.");
      } else {
        toast.success("Document added");
      }
      setOpen(false);
      setForm({ name: "", category: "other", fileUrl: "", description: "", expiresAt: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const remove = async (d) => {
    const ok = await confirm({ title: "Delete this document?", message: d.name, destructive: true, confirmText: "Delete" });
    if (!ok) return;
    try {
      await apiDelete(endpoints.selfService.documentById(d._id));
      toast.success("Deleted");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const decide = async (decision) => {
    try {
      await apiPost(endpoints.selfService.verifyDocument(verifyTarget._id), { decision, notes: verifyNotes });
      toast.success(decision === "verified" ? "Approved" : "Rejected");
      setVerifyTarget(null);
      setVerifyNotes("");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "name", label: "Name", render: (r) => (
      <Stack>
        <Typography fontWeight={500}>{r.name}</Typography>
        <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }}>
          {verificationChip(r.verificationStatus)}
          {expiryChip(r.expiresAt)}
        </Stack>
      </Stack>
    ) },
    { field: "category", label: "Category", render: (r) => <StatusChip status={r.category} /> },
    { field: "description", label: "Description", render: (r) => r.description || "—", wrap: true },
    { field: "createdAt", label: "Added", render: (r) => new Date(r.createdAt).toLocaleDateString() },
    {
      label: "Actions", sortable: false, exportable: false, align: "right",
      render: (r) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <IconButton size="small" component="a" href={r.fileUrl} target="_blank" onClick={(e) => e.stopPropagation()}><DownloadIcon fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); remove(r); }}><DeleteIcon fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  const hrColumns = [
    { field: "name", label: "Document", render: (r) => <Typography fontWeight={500}>{r.name}</Typography> },
    { field: "employeeId", label: "Employee" },
    { field: "category", label: "Category", render: (r) => <StatusChip status={r.category} /> },
    { field: "createdAt", label: "Uploaded", render: (r) => new Date(r.createdAt).toLocaleDateString() },
    {
      label: "Actions", sortable: false, exportable: false,
      render: (r) => (
        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" component="a" href={r.fileUrl} target="_blank"><DownloadIcon fontSize="small" /></IconButton>
          <Button size="small" variant="contained" color="success" onClick={() => setVerifyTarget(r)}>
            Review
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="Document Vault"
        subtitle="Your personal document storage — payslips, certificates, letters, IDs"
        icon={<FolderIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Add Document</Button>]}
      />

      {isHR && (
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
          <Tab label="My documents" />
          <Tab label={`Awaiting verification (${pendingVerification.length})`} />
          <Tab label={`Expiring soon (${expiring.length})`} />
        </Tabs>
      )}

      {(!isHR || tab === 0) && (
        <DataTable
          rows={docs}
          columns={columns}
          loading={loading}
          filters={[{ key: "category", label: "Category", field: "category", options: CATEGORIES.map((c) => ({ value: c, label: c })) }]}
          emptyTitle="No documents yet"
          emptyDescription="Upload your first document — ID proof, offer letter, certificates, etc."
          emptyCTA={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Add Document</Button>}
          exportFilename="documents.csv"
        />
      )}

      {isHR && tab === 1 && (
        <Box>
          {pendingVerification.length === 0 ? (
            <Alert severity="success">Nothing awaiting verification right now.</Alert>
          ) : (
            <DataTable rows={pendingVerification} columns={hrColumns} loading={loading} emptyTitle="" />
          )}
        </Box>
      )}

      {isHR && tab === 2 && (
        <Box>
          {expiring.length === 0 ? (
            <Alert severity="success">No documents expiring in the next 30 days.</Alert>
          ) : (
            <DataTable
              rows={expiring}
              columns={[
                { field: "name", label: "Document" },
                { field: "employeeId", label: "Employee" },
                { field: "category", label: "Category" },
                { field: "expiresAt", label: "Expires", render: (r) => expiryChip(r.expiresAt) },
              ]}
              loading={loading}
              emptyTitle=""
            />
          )}
        </Box>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Document</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={8}><TextField size="small" fullWidth label="Document Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={4}>
              <TextField select size="small" fullWidth label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}><TextField size="small" fullWidth label="File URL" helperText="Paste an uploaded file URL" value={form.fileUrl} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}>
              <TextField size="small" fullWidth type="date" label="Expiry date (optional)" InputLabelProps={{ shrink: true }}
                value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                helperText="You'll be reminded 30/14/7 days before expiry" />
            </Grid>
            <Grid item xs={12}><TextField size="small" fullWidth multiline rows={2} label="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Grid>
            {SENSITIVE_CATEGORIES.includes(form.category) && (
              <Grid item xs={12}>
                <Alert severity="info">
                  Documents in the <b>{form.category}</b> category are verified by HR before they're considered valid.
                </Alert>
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={add}>Add</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!verifyTarget} onClose={() => setVerifyTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Verify: {verifyTarget?.name}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Button startIcon={<DownloadIcon />} href={verifyTarget?.fileUrl} target="_blank" variant="outlined">
              Open document
            </Button>
            <TextField
              fullWidth multiline rows={3}
              label="Verification notes (required for rejection)"
              value={verifyNotes} onChange={(e) => setVerifyNotes(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVerifyTarget(null)}>Cancel</Button>
          <Button color="error" onClick={() => decide("rejected")} disabled={!verifyNotes}>
            Reject
          </Button>
          <Button variant="contained" color="success" onClick={() => decide("verified")}>
            Approve
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
