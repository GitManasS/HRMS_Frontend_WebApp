import React, { useEffect, useState } from "react";
import { Box, Button, Card, CardActionArea, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import SearchIcon from "@mui/icons-material/Search";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState } from "../ui";
import { useAuth } from "../../context/AuthContext";

export default function KnowledgeBase() {
  const { hasRole } = useAuth();
  const [articles, setArticles] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewer, setViewer] = useState(null);
  const [editor, setEditor] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/helpdesk/kb${q ? `?q=${encodeURIComponent(q)}` : ""}`);
      setArticles(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [q]);

  const view = async (slug) => {
    try {
      const res = await api.get(`/api/helpdesk/kb/${slug}`);
      setViewer(res.data.data);
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const vote = async (id, helpful) => {
    try { await api.post(`/api/helpdesk/kb/${id}/vote`, { helpful }); toast.success("Thanks for the feedback"); }
    catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const save = async () => {
    try {
      await api.put("/api/helpdesk/kb", editor);
      toast.success("Saved");
      setEditor(null); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <PageHeader title="Knowledge Base" subtitle="Self-help articles for common questions" icon={<LibraryBooksIcon />}
        actions={hasRole("admin", "hr") ? [<Button key="new" variant="contained" onClick={() => setEditor({ title: "", body: "", category: "" })}>New Article</Button>] : undefined} />

      <TextField fullWidth size="medium" placeholder="Search articles..." value={q} onChange={(e) => setQ(e.target.value)} sx={{ mb: 3 }}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }} />

      <Grid container spacing={2}>
        {loading ? <Grid item xs={12}>Loading...</Grid>
          : articles.length === 0 ? <Grid item xs={12}><EmptyState title="No articles found" description="Try a different search term" /></Grid>
          : articles.map((a) => (
            <Grid item xs={12} sm={6} md={4} key={a._id}>
              <Card sx={{ height: "100%" }}>
                <CardActionArea onClick={() => view(a.slug)} sx={{ height: "100%" }}>
                  <CardContent>
                    {a.category && <Typography variant="caption" color="primary">{a.category}</Typography>}
                    <Typography variant="h6" sx={{ mt: 0.5 }}>{a.title}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {a.body}
                    </Typography>
                    <Stack direction="row" spacing={2} mt={2}>
                      <Typography variant="caption" color="text.disabled">{a.views} views</Typography>
                      <Typography variant="caption" color="text.disabled">👍 {a.helpful}</Typography>
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
      </Grid>

      <Dialog open={!!viewer} onClose={() => setViewer(null)} fullWidth maxWidth="md">
        <DialogTitle>{viewer?.title}</DialogTitle>
        <DialogContent>
          <Typography variant="caption" color="text.secondary">{viewer?.category} • {viewer?.views} views</Typography>
          <Typography sx={{ whiteSpace: "pre-wrap", mt: 2 }}>{viewer?.body}</Typography>
          <Stack direction="row" spacing={2} mt={3}>
            <Typography variant="body2">Was this helpful?</Typography>
            <Button size="small" startIcon={<ThumbUpIcon />} onClick={() => vote(viewer._id, true)}>Yes ({viewer?.helpful})</Button>
            <Button size="small" startIcon={<ThumbDownIcon />} onClick={() => vote(viewer._id, false)}>No ({viewer?.notHelpful})</Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewer(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!editor} onClose={() => setEditor(null)} fullWidth maxWidth="md">
        <DialogTitle>{editor?._id ? "Edit" : "New"} Article</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField size="small" fullWidth label="Title" value={editor?.title || ""} onChange={(e) => setEditor({ ...editor, title: e.target.value })} />
            <TextField size="small" fullWidth label="Category" value={editor?.category || ""} onChange={(e) => setEditor({ ...editor, category: e.target.value })} />
            <TextField size="small" fullWidth multiline rows={12} label="Body (supports Markdown)" value={editor?.body || ""} onChange={(e) => setEditor({ ...editor, body: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditor(null)}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
