import React, { useEffect, useMemo, useState } from "react";
import { Avatar, Box, Card, CardContent, Chip, Grid, InputAdornment, MenuItem, Stack, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PeopleIcon from "@mui/icons-material/People";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import { toast } from "react-toastify";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState, CardSkeleton } from "../ui";

export default function TeamDirectory() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("all");
  const [loc, setLoc] = useState("all");

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiGet(endpoints.selfService.directory);
      setRows(res.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const departments = useMemo(() => Array.from(new Set(rows.map((r) => r.department).filter(Boolean))), [rows]);
  const locations = useMemo(() => Array.from(new Set(rows.map((r) => r.jobLocation).filter(Boolean))), [rows]);

  const filtered = rows.filter((r) => {
    if (dept !== "all" && r.department !== dept) return false;
    if (loc !== "all" && r.jobLocation !== loc) return false;
    if (!q.trim()) return true;
    const s = q.toLowerCase();
    return (r.name || "").toLowerCase().includes(s) || (r.email || "").toLowerCase().includes(s) || (r.employeeid || "").toLowerCase().includes(s) || (r.designation || "").toLowerCase().includes(s);
  });

  return (
    <Box p={3}>
      <PageHeader title="Team Directory" subtitle="Find and contact anyone in the org" icon={<PeopleIcon />} />

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} mb={3}>
        <TextField
          fullWidth size="small" placeholder="Search by name, email, employee ID, designation..."
          value={q} onChange={(e) => setQ(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
        />
        <TextField size="small" select value={dept} onChange={(e) => setDept(e.target.value)} sx={{ minWidth: 180 }} label="Department">
          <MenuItem value="all">All</MenuItem>
          {departments.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
        <TextField size="small" select value={loc} onChange={(e) => setLoc(e.target.value)} sx={{ minWidth: 180 }} label="Location">
          <MenuItem value="all">All</MenuItem>
          {locations.map((l) => <MenuItem key={l} value={l}>{l}</MenuItem>)}
        </TextField>
      </Stack>

      <Grid container spacing={2}>
        {loading ? Array.from({ length: 8 }).map((_, i) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={i}><CardSkeleton /></Grid>
        )) : filtered.length === 0 ? (
          <Grid item xs={12}><EmptyState title="No people match your filters" description="Try a different search or clear filters" /></Grid>
        ) : filtered.map((r) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={r._id}>
            <Card sx={{ height: "100%" }}>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar src={r.profilePicture} sx={{ width: 56, height: 56, bgcolor: "primary.main" }}>
                    {(r.name || "").slice(0, 1).toUpperCase()}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography fontWeight={600} noWrap>{r.name}</Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>{r.designation || r.role}</Typography>
                    {/* Was text.disabled (rgba(0,0,0,0.38) ≈ 2.0:1 on card)
                        — employee id is real content and needs WCAG AA
                        contrast. text.secondary lands at 4.5+:1. */}
                    <Typography variant="caption" color="text.secondary">{r.employeeid}</Typography>
                  </Box>
                </Stack>
                <Stack spacing={0.5} mt={2}>
                  {r.email && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <EmailIcon fontSize="small" color="action" />
                      <Typography variant="body2" noWrap component="a" href={`mailto:${r.email}`} sx={{ color: "primary.main", textDecoration: "none" }}>{r.email}</Typography>
                    </Stack>
                  )}
                  {r.contactNumber && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PhoneIcon fontSize="small" color="action" />
                      <Typography variant="body2">{r.contactNumber}</Typography>
                    </Stack>
                  )}
                  <Stack direction="row" spacing={0.5} flexWrap="wrap" mt={1}>
                    {r.department && <Chip size="small" label={r.department} />}
                    {r.jobLocation && <Chip size="small" variant="outlined" label={r.jobLocation} />}
                    {r.workMode && <Chip size="small" variant="outlined" label={r.workMode} />}
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
