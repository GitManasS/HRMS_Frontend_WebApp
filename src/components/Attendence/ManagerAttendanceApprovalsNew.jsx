import React, { useEffect, useMemo, useState } from "react";
import {
  Avatar, Box, Button, Chip, CircularProgress, Grid, IconButton, InputAdornment, MenuItem, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import { toast } from "react-toastify";
import api from "../../api/client";
import { PageHeader, SectionCard, StatCard, StatusChip, EmptyState } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";

const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const fmtTime = (d) => d ? new Date(d).toLocaleTimeString("en-IN", { hour12: true, hour: "2-digit", minute: "2-digit" }) : "—";

export default function ManagerAttendanceApprovalsNew() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [search, setSearch] = useState("");
  const [remarks, setRemarks] = useState({});
  const [actingId, setActingId] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/attendance/manager-approvals");
      setRequests(res.data?.requests || res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    const pending = requests.filter((r) => r.status === "pending").length;
    const approved = requests.filter((r) => r.status === "approved").length;
    const rejected = requests.filter((r) => r.status === "rejected").length;
    return { total: requests.length, pending, approved, rejected };
  }, [requests]);

  const visible = useMemo(() => {
    let out = requests;
    if (filter !== "all") out = out.filter((r) => r.status === filter);
    if (search) {
      const q = search.toLowerCase();
      out = out.filter((r) =>
        `${r.employeeName || ""} ${r.employeeid || ""} ${r.reason || ""}`.toLowerCase().includes(q)
      );
    }
    return out;
  }, [requests, filter, search]);

  const act = async (id, action) => {
    setActingId(id);
    try {
      const url = `/api/attendance/manager-approvals/${id}/${action}`;
      await api.put(url, { remark: remarks[id] || "" });
      toast.success(`Request ${action}d`);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setActingId(""); }
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Attendance Approvals"
        subtitle="Review your team's outside check-in requests"
        icon={<GroupsOutlinedIcon />}
        actions={[
          <IconButton key="r" onClick={load}><RefreshIcon /></IconButton>,
        ]}
      />

      <Grid container spacing={2} mb={3}>
        <Grid item xs={6} md={3}><StatCard label="Total" value={stats.total} accent="#6C50BF" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Pending" value={stats.pending} accent="#F9BC06" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Approved" value={stats.approved} accent="#39C645" /></Grid>
        <Grid item xs={6} md={3}><StatCard label="Rejected" value={stats.rejected} accent="#FF6B6B" /></Grid>
      </Grid>

      <SectionCard>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mb={2}>
          <TextField
            select size="small" value={filter} onChange={(e) => setFilter(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="approved">Approved</MenuItem>
            <MenuItem value="rejected">Rejected</MenuItem>
            <MenuItem value="all">All</MenuItem>
          </TextField>
          <TextField
            size="small" placeholder="Search employee…"
            value={search} onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
            sx={{ flex: 1 }}
          />
        </Stack>

        {loading ? (
          <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
        ) : visible.length === 0 ? (
          <EmptyState title="Nothing to review" subtitle="No requests match the current filter." />
        ) : (
          <Stack spacing={1.5}>
            {visible.map((r) => {
              const isPending = r.status === "pending";
              return (
                <Box key={r._id} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={3}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar src={r.profilePicture} sx={{ width: 40, height: 40, bgcolor: "primary.main" }}>
                          {(r.employeeName || "U").slice(0, 1).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{r.employeeName || r.employeeid}</Typography>
                          <Typography sx={{ fontSize: 11, color: "text.secondary" }}>{r.employeeid}</Typography>
                        </Box>
                      </Stack>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{fmtDate(r.checkInTime || r.attendanceDate)}</Typography>
                      <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                        In: {fmtTime(r.checkInTime)} • Out: {fmtTime(r.checkOutTime)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
                        <LocationOnOutlinedIcon sx={{ fontSize: 14, color: "text.secondary" }} />
                        <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{r.location || "Unknown"}</Typography>
                      </Stack>
                      <Typography sx={{ fontSize: 12 }}>{r.reason || r.checkInReason || "—"}</Typography>
                      <StatusChip status={r.status} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      {isPending ? (
                        <Stack spacing={1}>
                          <TextField
                            size="small" placeholder="Remark (optional)"
                            value={remarks[r._id] || ""}
                            onChange={(e) => setRemarks((rs) => ({ ...rs, [r._id]: e.target.value }))}
                          />
                          <Stack direction="row" spacing={1}>
                            <Button
                              size="small" variant="contained" color="success" fullWidth
                              startIcon={<CheckCircleOutlineIcon />}
                              disabled={actingId === r._id}
                              onClick={() => act(r._id, "approve")}
                            >Approve</Button>
                            <Button
                              size="small" variant="outlined" color="error" fullWidth
                              startIcon={<CancelOutlinedIcon />}
                              disabled={actingId === r._id}
                              onClick={() => act(r._id, "reject")}
                            >Reject</Button>
                          </Stack>
                        </Stack>
                      ) : (
                        r.managerRemark && (
                          <Chip label={`Remark: ${r.managerRemark}`} size="small" variant="outlined" sx={{ fontSize: 11 }} />
                        )
                      )}
                    </Grid>
                  </Grid>
                </Box>
              );
            })}
          </Stack>
        )}
      </SectionCard>
    </Box>
  );
}
