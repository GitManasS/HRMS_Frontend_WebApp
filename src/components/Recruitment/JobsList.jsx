import React, { useEffect, useState } from "react";
import { Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Menu, MenuItem, Stack, TextField, Tooltip, Typography } from "@mui/material";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import AddIcon from "@mui/icons-material/Add";
import WorkIcon from "@mui/icons-material/Work";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import DataObjectOutlinedIcon from "@mui/icons-material/DataObjectOutlined";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { apiGet, apiPost } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip } from "../ui";
const FRONTEND_BASE = typeof window !== "undefined" ? window.location.origin : "";

function jobPublicUrl(job) {
  return `${FRONTEND_BASE}/careers/${job._id}`;
}

function describeJobForShare(job) {
  const parts = [
    job.title,
    job.department && `· ${job.department}`,
    job.location && `· ${job.location}`,
    job.workMode && `· ${job.workMode}`,
  ].filter(Boolean);
  return parts.join(" ");
}

export default function JobsList() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [shareMenu, setShareMenu] = useState(null); // { anchor, job }
  const [feedsOpen, setFeedsOpen] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", department: "", location: "", workMode: "onsite", employmentType: "full_time", description: "", openings: 1, status: "draft" });

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text).then(
      () => toast.success(`${label} copied to clipboard`),
      () => toast.error("Copy failed — try again"),
    );
  };

  const shareToLinkedIn = (job) => {
    const url = jobPublicUrl(job);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      "_blank", "noopener,width=600,height=600",
    );
  };

  const shareToNaukri = (job) => {
    // Naukri's Employer dashboard doesn't have a public deep-link, so open it + copy
    // a prefilled description for easy paste.
    const text = `${job.title}\n\n${job.description || ""}\n\n${describeJobForShare(job)}\n\nApply: ${jobPublicUrl(job)}`;
    navigator.clipboard.writeText(text).catch(() => {});
    toast.info("Job description copied · opening Naukri employer portal in a new tab");
    window.open("https://employer.naukri.com/jobposting", "_blank", "noopener");
  };

  const shareViaEmail = (job) => {
    const subject = encodeURIComponent(`We're hiring: ${job.title}`);
    const body = encodeURIComponent(
      `Hi,\n\nWe're hiring for ${job.title}${job.department ? ` in ${job.department}` : ""}${job.location ? ` (${job.location})` : ""}.\n\n${job.description || ""}\n\nDetails & apply: ${jobPublicUrl(job)}\n\nThanks!`,
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const shareViaWhatsApp = (job) => {
    const text = encodeURIComponent(
      `🚀 We're hiring: *${job.title}*\n${describeJobForShare(job)}\n\nApply: ${jobPublicUrl(job)}`,
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener");
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiGet(endpoints.recruitment.jobs);
      setJobs(res.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.title) return toast.error("Title required");
    try {
      await apiPost(endpoints.recruitment.jobs, form);
      toast.success("Job posted");
      setOpen(false);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "title", label: "Title", render: (r) => <Typography fontWeight={500}>{r.title}</Typography> },
    { field: "department", label: "Department", render: (r) => r.department || "—" },
    { field: "location", label: "Location", render: (r) => r.location || "—" },
    {
      field: "hiringManager", label: "Hiring manager",
      render: (r) => r.hiringManagerInfo ? (
        <Tooltip title={`${r.hiringManagerInfo.name} · ${r.hiringManagerInfo.designation || r.hiringManagerInfo.role || ""}`}>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Avatar src={r.hiringManagerInfo.profilePicture} sx={{ width: 22, height: 22, fontSize: 11 }}>
              {r.hiringManagerInfo.name?.[0]}
            </Avatar>
            <Typography variant="body2" sx={{ fontSize: 13 }}>{r.hiringManagerInfo.name}</Typography>
          </Stack>
        </Tooltip>
      ) : <Typography variant="caption" color="text.disabled" fontStyle="italic">unassigned</Typography>,
    },
    {
      field: "_candidates", label: "Candidates", align: "right",
      render: (r) => (
        <Chip size="small" icon={<PeopleAltOutlinedIcon sx={{ fontSize: "12px !important" }} />} label={r.candidateCount || 0} />
      ),
    },
    {
      field: "_panelists", label: "Panel", align: "right",
      render: (r) => r.panelistCount > 0 ? (
        <Chip size="small" icon={<GroupOutlinedIcon sx={{ fontSize: "12px !important" }} />} label={r.panelistCount} />
      ) : <Typography variant="caption" color="text.disabled">—</Typography>,
    },
    { field: "workMode", label: "Mode", render: (r) => r.workMode?.replace("_", " ") || "—" },
    { field: "openings", label: "Openings", align: "right" },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    {
      field: "_share", label: "Share", sortable: false, exportable: false,
      render: (r) => r.status === "open" ? (
        <Tooltip title="Share this job externally">
          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); setShareMenu({ anchor: e.currentTarget, job: r }); }}
          >
            <ShareOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ) : (
        <Typography sx={{ fontSize: 11, color: "text.disabled" }}>—</Typography>
      ),
    },
  ];

  const feedUrl = (path) => `/api/jobs-feed/${path}`;

  return (
    <Box p={3}>
      <PageHeader
        title="Jobs"
        subtitle="Open positions and hiring pipeline"
        icon={<WorkIcon />}
        actions={[
          <Button key="feeds" variant="outlined" startIcon={<DataObjectOutlinedIcon />} onClick={() => setFeedsOpen(true)}>
            Public Feeds
          </Button>,
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Post Job</Button>,
        ]}
      />

      <DataTable
        rows={jobs}
        columns={columns}
        loading={loading}
        onRowClick={(r) => navigate(`/recruitment/jobs/${r._id}`)}
        filters={[
          { key: "status", label: "Status", field: "status", options: ["draft", "open", "on_hold", "closed"].map((s) => ({ value: s, label: s })) },
          { key: "mode", label: "Mode", field: "workMode", options: ["onsite", "remote", "hybrid"].map((s) => ({ value: s, label: s })) },
        ]}
        emptyTitle="No jobs posted"
        emptyDescription="Create your first job posting to start receiving applications"
        emptyCTA={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Post Job</Button>}
        exportFilename="jobs.csv"
      />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>New Job Posting</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></Grid>
            <Grid item xs={12} sm={4}><TextField size="small" fullWidth label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Grid>
            <Grid item xs={12} sm={4}><TextField size="small" select fullWidth label="Work Mode" value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value })}>
              <MenuItem value="onsite">Onsite</MenuItem><MenuItem value="remote">Remote</MenuItem><MenuItem value="hybrid">Hybrid</MenuItem>
            </TextField></Grid>
            <Grid item xs={12} sm={4}><TextField size="small" select fullWidth label="Type" value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })}>
              <MenuItem value="full_time">Full Time</MenuItem><MenuItem value="part_time">Part Time</MenuItem><MenuItem value="contract">Contract</MenuItem><MenuItem value="intern">Intern</MenuItem>
            </TextField></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="number" label="Openings" value={form.openings} onChange={(e) => setForm({ ...form, openings: Number(e.target.value) })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" select fullWidth label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <MenuItem value="draft">Draft</MenuItem><MenuItem value="open">Open</MenuItem><MenuItem value="on_hold">On Hold</MenuItem><MenuItem value="closed">Closed</MenuItem>
            </TextField></Grid>
            <Grid item xs={12}><TextField size="small" fullWidth multiline rows={4} label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={create}>Create</Button>
        </DialogActions>
      </Dialog>

      {/* Share menu (per-job) */}
      <Menu
        open={!!shareMenu}
        anchorEl={shareMenu?.anchor}
        onClose={() => setShareMenu(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <MenuItem onClick={() => { shareToLinkedIn(shareMenu.job); setShareMenu(null); }}>
          <LinkedInIcon fontSize="small" sx={{ mr: 1.5, color: "#0A66C2" }} />
          Share on LinkedIn
        </MenuItem>
        <MenuItem onClick={() => { shareToNaukri(shareMenu.job); setShareMenu(null); }}>
          <OpenInNewIcon fontSize="small" sx={{ mr: 1.5, color: "#4A90E2" }} />
          Post to Naukri (copy + open)
        </MenuItem>
        <MenuItem onClick={() => { shareViaWhatsApp(shareMenu.job); setShareMenu(null); }}>
          <Box component="span" sx={{ mr: 1.5, fontSize: 16, width: 20, textAlign: "center" }}>📱</Box>
          Share via WhatsApp
        </MenuItem>
        <MenuItem onClick={() => { shareViaEmail(shareMenu.job); setShareMenu(null); }}>
          <Box component="span" sx={{ mr: 1.5, fontSize: 16, width: 20, textAlign: "center" }}>✉️</Box>
          Share via Email
        </MenuItem>
        <MenuItem onClick={() => { copyText(jobPublicUrl(shareMenu.job), "Job URL"); setShareMenu(null); }}>
          <ContentCopyOutlinedIcon fontSize="small" sx={{ mr: 1.5 }} />
          Copy public URL
        </MenuItem>
      </Menu>

      {/* Public feeds dialog */}
      <Dialog open={feedsOpen} onClose={() => setFeedsOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Public Job Feeds</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            These URLs expose your <b>open</b> jobs in formats external job boards + search engines can consume.
            No authentication required. Submit them to each platform's dashboard — then they'll sync automatically.
          </Typography>

          <FeedRow
            title="Indeed XML Feed"
            url={feedUrl("indeed.xml")}
            help="Submit in your Indeed Publisher dashboard (free). Indeed crawls this URL every few hours."
            docs="https://docs.indeed.com/xml-feed"
            copyText={copyText}
          />
          <FeedRow
            title="Google for Jobs (schema.org JSON-LD)"
            url={feedUrl("schema-org.json")}
            help="Embed each job's JSON-LD in its /careers/:id page and Google will index it. Also used by job search sites."
            docs="https://developers.google.com/search/docs/appearance/structured-data/job-posting"
            copyText={copyText}
          />
          <FeedRow
            title="RSS Feed (for aggregators)"
            url={feedUrl("rss.xml")}
            help="Generic RSS 2.0 feed for job aggregators, internal dashboards, Zapier, etc."
            copyText={copyText}
          />
          <FeedRow
            title="Plain JSON"
            url={feedUrl("openings")}
            help="Structured JSON of all open jobs — for custom integrations."
            copyText={copyText}
          />

          <Box sx={{ mt: 3, p: 2, bgcolor: "background.default", borderRadius: 2, border: "1px solid", borderColor: "divider" }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 1 }}>
              Paid boards
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              <b>LinkedIn Talent Hub / Naukri Employer</b> require paid enterprise contracts — no public API.
              Use the "Share" button on each job for a one-click post to LinkedIn or a prefilled Naukri form.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeedsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function FeedRow({ title, url, help, docs, copyText }) {
  return (
    <Box sx={{ p: 2, mb: 1.5, borderRadius: 2, border: "1px solid", borderColor: "divider" }}>
      <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
        <Typography fontWeight={700} sx={{ fontSize: 14 }}>{title}</Typography>
        {docs && <Chip label="docs ↗" size="small" component="a" href={docs} target="_blank" clickable sx={{ height: 20, fontSize: 10 }} />}
      </Stack>
      <Typography variant="caption" color="text.secondary" display="block" mb={1}>{help}</Typography>
      <Stack direction="row" spacing={1} alignItems="center">
        <TextField
          size="small" fullWidth value={url} InputProps={{ readOnly: true, sx: { fontFamily: "monospace", fontSize: 12 } }}
          onFocus={(e) => e.target.select()}
        />
        <Tooltip title="Copy">
          <IconButton size="small" onClick={() => copyText(url, title)}><ContentCopyOutlinedIcon fontSize="small" /></IconButton>
        </Tooltip>
        <Tooltip title="Open">
          <IconButton size="small" component="a" href={url} target="_blank" rel="noopener"><OpenInNewIcon fontSize="small" /></IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}
