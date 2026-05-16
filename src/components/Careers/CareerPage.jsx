import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Card, CardActions, CardContent, Chip, Container, Dialog, DialogActions, DialogContent, DialogTitle, Grid, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import WorkIcon from "@mui/icons-material/Work";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import axios from "axios";
import { toast } from "react-toastify";
export default function CareerPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", resumeUrl: "", experience: "", expectedCtc: "", currentCompany: "", message: "" });

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`/api/public/careers/jobs`);
        setJobs(res.data.data || []);
      } catch (err) { toast.error("Could not load jobs"); } finally { setLoading(false); }
    })();
  }, []);

  // Inject Google for Jobs structured data (schema.org/JobPosting)
  // Once published and crawled, jobs appear in Google's job search panel.
  useEffect(() => {
    if (!jobs.length) return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "careers-jsonld";
    script.text = JSON.stringify(
      jobs.map((j) => ({
        "@context": "https://schema.org",
        "@type": "JobPosting",
        title: j.title,
        description: [
          j.description,
          j.responsibilities?.length ? "\n\nResponsibilities:\n" + j.responsibilities.map((r) => `- ${r}`).join("\n") : "",
          j.requirements?.length ? "\n\nRequirements:\n" + j.requirements.map((r) => `- ${r}`).join("\n") : "",
        ].filter(Boolean).join("") || j.title,
        datePosted: (j.publishedAt || j.createdAt || new Date().toISOString()),
        employmentType: ({ full_time: "FULL_TIME", part_time: "PART_TIME", contract: "CONTRACTOR", intern: "INTERN" }[j.employmentType] || "FULL_TIME"),
        hiringOrganization: { "@type": "Organization", name: "InfyU Labs", sameAs: window.location.origin },
        jobLocation: j.workMode === "remote"
          ? { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: "IN" } }
          : { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: j.location || "India", addressCountry: "IN" } },
        ...(j.workMode === "remote" && { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "India" } }),
        ...(j.salaryMin || j.salaryMax ? {
          baseSalary: {
            "@type": "MonetaryAmount", currency: "INR",
            value: { "@type": "QuantitativeValue", minValue: j.salaryMin, maxValue: j.salaryMax, unitText: "YEAR" },
          },
        } : {}),
        directApply: true,
        url: `${window.location.origin}/careers/${j._id}`,
      }))
    );
    document.head.appendChild(script);
    return () => { document.getElementById("careers-jsonld")?.remove(); };
  }, [jobs]);

  const filtered = useMemo(() => {
    if (!q.trim()) return jobs;
    const s = q.toLowerCase();
    return jobs.filter((j) => [j.title, j.department, j.location, (j.tags || []).join(" ")].filter(Boolean).join(" ").toLowerCase().includes(s));
  }, [jobs, q]);

  const apply = async () => {
    if (!form.name || !form.email) return toast.error("Name and email required");
    try {
      await axios.post(`/api/public/careers/apply`, { ...form, jobId: selected._id });
      toast.success("Application received!");
      setSelected(null);
      setForm({ name: "", email: "", phone: "", resumeUrl: "", experience: "", expectedCtc: "", currentCompany: "", message: "" });
    } catch (err) { toast.error(err.response?.data?.message || "Could not submit"); }
  };

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Box sx={{ bgcolor: "primary.main", color: "white", py: 8, textAlign: "center" }}>
        <Container maxWidth="md">
          <Typography variant="h3" fontWeight={700} gutterBottom>Join our team</Typography>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>Explore open positions and apply today</Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <TextField
          fullWidth size="medium" placeholder="Search by title, department, location..."
          value={q} onChange={(e) => setQ(e.target.value)} sx={{ mb: 4 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
        />
        {loading ? <Typography>Loading positions...</Typography>
          : filtered.length === 0 ? <Typography color="text.secondary">No open positions right now. Check back later!</Typography>
          : (
            <Grid container spacing={2}>
              {filtered.map((j) => (
                <Grid item xs={12} md={6} key={j._id}>
                  <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                    <CardContent sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                        <WorkIcon color="primary" />
                        <Typography variant="h6" fontWeight={600}>{j.title}</Typography>
                      </Stack>
                      <Stack direction="row" spacing={2} mb={2} flexWrap="wrap">
                        {j.department && <Chip size="small" label={j.department} />}
                        {j.location && <Chip size="small" icon={<LocationOnIcon />} label={j.location} />}
                        {j.workMode && <Chip size="small" label={j.workMode} variant="outlined" />}
                        {j.employmentType && <Chip size="small" label={j.employmentType?.replace("_", " ")} variant="outlined" />}
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {j.description}
                      </Typography>
                    </CardContent>
                    <CardActions sx={{ px: 2, pb: 2 }}>
                      <Button variant="contained" onClick={() => setSelected(j)}>Apply Now</Button>
                      <Typography variant="caption" color="text.secondary" sx={{ ml: "auto" }}>{j.openings} opening{j.openings > 1 ? "s" : ""}</Typography>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
      </Container>

      <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>Apply for {selected?.title}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField fullWidth size="small" label="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField fullWidth size="small" type="email" label="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <TextField fullWidth size="small" label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <TextField fullWidth size="small" label="Resume URL" helperText="Upload to Drive/Dropbox and paste link" value={form.resumeUrl} onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField fullWidth size="small" type="number" label="Experience (years)" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
              <TextField fullWidth size="small" type="number" label="Expected CTC" value={form.expectedCtc} onChange={(e) => setForm({ ...form, expectedCtc: e.target.value })} />
            </Stack>
            <TextField fullWidth size="small" label="Current Company" value={form.currentCompany} onChange={(e) => setForm({ ...form, currentCompany: e.target.value })} />
            <TextField fullWidth size="small" multiline rows={3} label="Why do you want this role?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button variant="contained" onClick={apply}>Submit Application</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
