import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardContent, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, TextField, Typography } from "@mui/material";
import ArticleIcon from "@mui/icons-material/Article";
import AddIcon from "@mui/icons-material/Add";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import { toast } from "react-toastify";
import api, { apiGet, apiPost, apiDelete } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, DataTable, StatusChip, EmptyState, useConfirm } from "../ui";
import { useAuth } from "../../context/AuthContext";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";

export default function Letters() {
  const { hasRole } = useAuth();
  const confirm = useConfirm();
  const [letters, setLetters] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewer, setViewer] = useState(null);
  const [previewer, setPreviewer] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [issueOpen, setIssueOpen] = useState(false);
  const [form, setForm] = useState({ templateId: "", employeeId: "", kind: "custom", subject: "", variables: {}, body: "", purpose: "" });
  const [drafting, setDrafting] = useState(false);

  const preview = async () => {
    if (!form.employeeId) return toast.error("Employee ID required");
    setPreviewing(true);
    try {
      const res = await apiPost(endpoints.selfService.previewLetter, {
        templateId: form.templateId || undefined,
        employeeId: form.employeeId,
        kind: form.kind,
        subject: form.subject,
        body: form.body,
        variables: form.variables,
      });
      setPreviewer(res.data);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setPreviewing(false); }
  };

  const removeLetter = async (letter) => {
    const ok = await confirm({
      title: "Delete this letter?",
      message: `This will permanently delete "${letter.subject || letter.kind}". The employee will no longer see it in their portal.`,
      destructive: true, confirmText: "Delete",
    });
    if (!ok) return;
    try {
      await apiDelete(endpoints.selfService.letterById(letter._id));
      toast.success("Letter deleted");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const aiDraft = async () => {
    if (!form.employeeId) return toast.error("Employee ID required for AI draft");
    if (!form.kind || form.kind === "custom") return toast.error("Pick a letter kind first (e.g. experience, address_proof)");
    setDrafting(true);
    try {
      const res = await api.post(endpoints.ai.draftLetter, {
        kind: form.kind,
        employeeId: form.employeeId,
        purpose: form.purpose,
      });
      setForm((f) => ({ ...f, body: res.data?.body || "" }));
      toast.success("Draft generated · review and adjust before issuing");
    } catch (err) {
      const msg = err.response?.data?.msg || extractErrorMessage(err);
      toast.error(err.response?.status === 503 ? "AI drafter not configured" : msg);
    } finally { setDrafting(false); }
  };

  const load = async () => {
    setLoading(true);
    try {
      const [l, t] = await Promise.all([
        apiGet(endpoints.selfService.letters),
        apiGet(endpoints.selfService.letterTemplates),
      ]);
      setLetters(l.data || []);
      setTemplates(t.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const issue = async () => {
    if (!form.employeeId) return toast.error("Employee ID required");
    try {
      const payload = {
        ...form,
        renderedBody: form.body || undefined,
      };
      await apiPost(endpoints.selfService.issueLetter, payload);
      toast.success("Letter issued");
      setIssueOpen(false);
      setForm({ templateId: "", employeeId: "", kind: "custom", subject: "", variables: {}, body: "", purpose: "" });
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "subject", label: "Subject", render: (r) => r.subject || r.kind },
    { field: "kind", label: "Kind", render: (r) => <StatusChip status={r.kind} /> },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { field: "issuedAt", label: "Issued", render: (r) => r.issuedAt ? new Date(r.issuedAt).toLocaleDateString() : "—" },
    {
      label: "Action", sortable: false, exportable: false,
      render: (r) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" onClick={(e) => { e.stopPropagation(); setViewer(r); }}>View</Button>
          {hasRole("admin", "hr") && (
            <Button size="small" color="error" startIcon={<DeleteIcon fontSize="small" />}
              onClick={(e) => { e.stopPropagation(); removeLetter(r); }}>
              Delete
            </Button>
          )}
        </Stack>
      ),
    },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="Letters"
        subtitle="Experience letters, bonafide certificates, address proofs, and more"
        icon={<ArticleIcon />}
        actions={hasRole("admin", "hr") ? [
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setIssueOpen(true)}>Issue Letter</Button>,
        ] : undefined}
      />

      <DataTable
        rows={letters}
        columns={columns}
        loading={loading}
        emptyTitle="No letters yet"
        emptyDescription="Issued letters will appear here"
        exportFilename="letters.csv"
      />

      <Dialog open={!!viewer} onClose={() => setViewer(null)} fullWidth maxWidth="md">
        <DialogTitle>{viewer?.subject || viewer?.kind}</DialogTitle>
        <DialogContent>
          <Box sx={{ p: 2, bgcolor: "background.default", borderRadius: 1, whiteSpace: "pre-wrap", fontFamily: "serif", minHeight: 300 }}>
            {viewer?.renderedBody}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => window.print()}>Print</Button>
          <Button onClick={() => setViewer(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={issueOpen} onClose={() => setIssueOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Issue Letter</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12}>
              <TextField select fullWidth size="small" label="Template" value={form.templateId} onChange={(e) => {
                const t = templates.find((x) => x._id === e.target.value);
                setForm({ ...form, templateId: e.target.value, kind: t?.kind || form.kind, subject: t?.subject || form.subject });
              }}>
                {templates.length === 0 && <MenuItem value=""><em>No templates available</em></MenuItem>}
                {templates.map((t) => <MenuItem key={t._id} value={t._id}>{t.name} {t.kind ? `· ${t.kind}` : ""}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Employee ID" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} /></Grid>
            <Grid item xs={12} sm={3}>
              <TextField select size="small" fullWidth label="Kind" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                {["experience", "relieving", "address_proof", "salary_certificate", "bonafide", "offer", "promotion", "custom"].map((k) => <MenuItem key={k} value={k}>{k.replace(/_/g, " ")}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={3}><TextField size="small" fullWidth label="Subject (override)" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></Grid>
            <Grid item xs={12}>
              <TextField size="small" fullWidth label="Purpose (optional)" placeholder="e.g. For visa application, rental agreement, bank loan" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <Stack direction="row" spacing={1} mb={1}>
                <Button
                  size="small" variant="contained" onClick={aiDraft} disabled={drafting || !form.employeeId}
                  startIcon={drafting ? <CircularProgress size={14} color="inherit" /> : <AutoAwesomeOutlinedIcon />}
                  sx={{ background: "linear-gradient(135deg, #6C50BF 0%, #A684E8 100%)", "&:hover": { background: "linear-gradient(135deg, #5a3fa8 0%, #9b74e0 100%)" } }}
                >
                  {drafting ? "Drafting…" : "AI Draft"}
                </Button>
                <Typography sx={{ alignSelf: "center", fontSize: 11, color: "text.secondary" }}>
                  Let AI write a first draft · review carefully before issuing
                </Typography>
              </Stack>
              <TextField
                fullWidth multiline minRows={8} maxRows={20} label="Letter Body"
                value={form.body || ""} onChange={(e) => setForm({ ...form, body: e.target.value })}
                InputProps={{ sx: { fontFamily: "monospace", fontSize: 13 } }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIssueOpen(false)}>Cancel</Button>
          <Button
            onClick={preview}
            disabled={previewing || !form.employeeId}
            startIcon={previewing ? <CircularProgress size={14} /> : <VisibilityIcon fontSize="small" />}
          >
            Preview
          </Button>
          <Button variant="contained" onClick={issue}>Issue</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!previewer} onClose={() => setPreviewer(null)} fullWidth maxWidth="md">
        <DialogTitle>Preview: {previewer?.subject || previewer?.kind}</DialogTitle>
        <DialogContent>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
            This letter has NOT been issued yet. Click "Issue" below if everything looks right.
          </Typography>
          <Box sx={{ p: 2, bgcolor: "background.default", borderRadius: 1, whiteSpace: "pre-wrap", fontFamily: "serif", minHeight: 300, border: "1px dashed", borderColor: "divider" }}>
            {previewer?.renderedBody}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewer(null)}>Close</Button>
          <Button variant="contained" onClick={() => { setPreviewer(null); issue(); }}>Issue</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
