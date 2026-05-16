import React, { useEffect, useState } from "react";
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import DeleteIcon from "@mui/icons-material/Delete";
import HistoryIcon from "@mui/icons-material/History";
import DownloadIcon from "@mui/icons-material/Download";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { useAuth } from "../../context/AuthContext";
import { useConfirm } from "../ui";

export default function PoliciesList() {
  const { hasRole } = useAuth();
  const confirm = useConfirm();
  const isAdmin = hasRole && hasRole("admin", "hr");
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.policies.list);
      setPolicies(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const acknowledge = async (id) => {
    try {
      await api.post(endpoints.policies.acknowledge(id));
      toast.success("Acknowledged");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const unpublish = async (policy) => {
    const ok = await confirm({
      title: "Unpublish policy?",
      message: `"${policy.title}" will stop appearing to employees but the history of acknowledgments is preserved.`,
      confirmText: "Unpublish",
    });
    if (!ok) return;
    try {
      await api.post(endpoints.policies.unpublish(policy._id));
      toast.success("Unpublished");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const remove = async (policy) => {
    const ok = await confirm({
      title: "Delete policy permanently?",
      message: `This will permanently delete "${policy.title}" and all its acknowledgments. Prefer "Unpublish" to hide it while preserving history.`,
      destructive: true, confirmText: "Delete permanently",
    });
    if (!ok) return;
    try {
      await api.delete(endpoints.policies.byId(policy._id));
      toast.success("Deleted");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const [diffTarget, setDiffTarget] = useState(null);
  const [diffVersions, setDiffVersions] = useState([]);
  const [fromV, setFromV] = useState("");
  const [toV, setToV] = useState("");
  const [diffLines, setDiffLines] = useState([]);

  const openDiff = async (policy) => {
    setDiffTarget(policy);
    try {
      const res = await api.get(endpoints.policiesExt.versions(policy._id));
      const vs = res.data?.data?.versions || [];
      setDiffVersions(vs);
      if (vs.length >= 2) {
        setFromV(vs[vs.length - 2].version);
        setToV(vs[vs.length - 1].version || policy.version);
      }
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const fetchDiff = async () => {
    if (!fromV || !toV) return;
    try {
      const res = await api.get(`${endpoints.policiesExt.diff(diffTarget._id)}?from=${fromV}&to=${toV}`);
      setDiffLines(res.data?.data?.diff || []);
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const exportAcks = (policy) => {
    const url = endpoints.policiesExt.exportAcks(policy._id);
    window.open(url, "_blank");
  };

  return (
    <Box p={3}>
      <Typography component="h1" variant="h4" gutterBottom>Policies</Typography>
      {loading ? <Typography>Loading...</Typography>
        : policies.length === 0 ? <Typography color="text.secondary">No policies published</Typography>
        : policies.map((p) => (
          <Accordion key={p._id} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ width: "100%" }}>
                <Box>
                  <Typography variant="subtitle1">{p.title}</Typography>
                  <Typography variant="caption" color="text.secondary">v{p.version} • {p.category} • Effective: {new Date(p.effectiveFrom).toLocaleDateString()}</Typography>
                </Box>
                {p.requiresAcknowledgment && (
                  <Chip size="small" label={p.acknowledged ? "Acknowledged" : "Pending"} color={p.acknowledged ? "success" : "warning"} sx={{ mr: 2 }} />
                )}
              </Stack>
            </AccordionSummary>
            <AccordionDetails>
              <Typography sx={{ whiteSpace: "pre-wrap", mb: 2 }}>{p.content}</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {p.documentUrl && <Button href={p.documentUrl} target="_blank" variant="outlined" size="small">View Document</Button>}
                {p.requiresAcknowledgment && !p.acknowledged && (
                  <Button variant="contained" size="small" onClick={() => acknowledge(p._id)}>Acknowledge</Button>
                )}
                {isAdmin && p.published !== false && (
                  <Button size="small" startIcon={<UnpublishedIcon fontSize="small" />} onClick={() => unpublish(p)}>
                    Unpublish
                  </Button>
                )}
                {isAdmin && (
                  <Button size="small" startIcon={<HistoryIcon fontSize="small" />} onClick={() => openDiff(p)}>
                    Version diff
                  </Button>
                )}
                {isAdmin && (
                  <Button size="small" startIcon={<DownloadIcon fontSize="small" />} onClick={() => exportAcks(p)}>
                    Export acks
                  </Button>
                )}
                {isAdmin && (
                  <Button size="small" color="error" startIcon={<DeleteIcon fontSize="small" />} onClick={() => remove(p)}>
                    Delete
                  </Button>
                )}
              </Stack>
            </AccordionDetails>
          </Accordion>
        ))}

      <Dialog open={!!diffTarget} onClose={() => { setDiffTarget(null); setDiffLines([]); }} fullWidth maxWidth="md">
        <DialogTitle>Version history: {diffTarget?.title}</DialogTitle>
        <DialogContent>
          <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <TextField select size="small" label="From" value={fromV} onChange={(e) => setFromV(e.target.value)}>
              {diffVersions.map((v) => <MenuItem key={v.version} value={v.version}>v{v.version}{v.isCurrent && " (current)"}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="To" value={toV} onChange={(e) => setToV(e.target.value)}>
              {diffVersions.map((v) => <MenuItem key={v.version} value={v.version}>v{v.version}{v.isCurrent && " (current)"}</MenuItem>)}
            </TextField>
            <Button variant="contained" onClick={fetchDiff}>View diff</Button>
          </Stack>
          {diffLines.length > 0 && (
            <Box sx={{ fontFamily: "monospace", fontSize: 13, bgcolor: "background.default", p: 2, borderRadius: 1, maxHeight: 400, overflow: "auto" }}>
              {diffLines.map((d, i) => (
                <Box key={i} sx={{
                  bgcolor: d.type === "add" ? "success.lighter" : d.type === "remove" ? "error.lighter" : "transparent",
                  color: d.type === "add" ? "success.dark" : d.type === "remove" ? "error.dark" : "text.primary",
                  px: 1, py: 0.25,
                }}>
                  {d.type === "add" ? "+ " : d.type === "remove" ? "- " : "  "}
                  {d.text || "\u00A0"}
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setDiffTarget(null); setDiffLines([]); }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
