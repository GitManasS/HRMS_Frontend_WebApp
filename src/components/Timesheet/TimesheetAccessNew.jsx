import React, { useEffect, useMemo, useState } from "react";
import {
  Avatar, Box, Button, Chip, CircularProgress, Collapse, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, IconButton, InputAdornment, Pagination,
  Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { toast } from "react-toastify";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import PeopleOutlineOutlinedIcon from "@mui/icons-material/PeopleOutlineOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import api from "../../api/client";
import { PageHeader, SectionCard, StatCard, EmptyState } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";

export default function TimesheetAccessNew() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState({});
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const approveTimesheet = async (t) => {
    try {
      await api.post(`/api/timesheet/${t._id}/approve`);
      toast.success("Timesheet approved");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const rejectTimesheet = async () => {
    if (!rejectReason.trim()) return toast.error("Rejection reason required");
    try {
      await api.post(`/api/timesheet/${rejectTarget._id}/reject`, { reason: rejectReason });
      toast.success("Timesheet rejected — employee notified");
      setRejectTarget(null);
      setRejectReason("");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const statusChip = (status) => {
    const map = { Pending: "warning", Approved: "success", Rejected: "error", Resubmitted: "info", Draft: "default" };
    return <Chip size="small" label={status || "Pending"} color={map[status] || "default"} />;
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/timesheet/logined/getSubordinateTimesheets?page=${page}&limit=15`);
      setRows(Array.isArray(res.data?.timesheets) ? res.data.timesheets : res.data?.data || []);
      setTotal(res.data?.total || 0);
      setTotalPages(res.data?.pages || 1);
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setRows([]);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const filtered = useMemo(() => {
    if (!search) return rows;
    const q = search.toLowerCase();
    return rows.filter((t) =>
      `${t.employeeName || ""} ${t.employeeid || ""}`.toLowerCase().includes(q) ||
      (t.taskDetails || []).some((x) => (x.taskName || "").toLowerCase().includes(q))
    );
  }, [rows, search]);

  const stats = useMemo(() => {
    const employees = new Set(rows.map((r) => r.employeeid));
    const totalHours = rows.reduce((s, t) => s + (t.taskDetails || []).reduce((ss, x) => ss + (parseFloat(x.duration) || 0), 0), 0);
    return { employees: employees.size, totalHours: totalHours.toFixed(1), entries: total };
  }, [rows, total]);

  const exportCsv = () => {
    const header = ["Employee ID", "Employee", "Date", "Task", "Project", "Hours"];
    const rowsOut = [];
    filtered.forEach((t) => (t.taskDetails || []).forEach((task) => {
      rowsOut.push([
        t.employeeid, t.employeeName,
        new Date(t.date).toLocaleDateString("en-IN"),
        task.taskName, task.project || "",
        task.duration || "0",
      ]);
    }));
    const csv = [header, ...rowsOut].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `team-timesheets-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Team Timesheets"
        subtitle="Review your reports' work logs"
        icon={<GroupsOutlinedIcon />}
        actions={[
          <Button key="e" variant="outlined" startIcon={<DownloadOutlinedIcon />} onClick={exportCsv}>Export CSV</Button>,
        ]}
      />

      <Grid container spacing={2} mb={3}>
        <Grid item xs={6} md={4}><StatCard label="Entries" value={total} icon={<AccessTimeOutlinedIcon />} accent="#6C50BF" /></Grid>
        <Grid item xs={6} md={4}><StatCard label="Employees" value={stats.employees} icon={<PeopleOutlineOutlinedIcon />} accent="#39C645" /></Grid>
        <Grid item xs={6} md={4}><StatCard label="Hours (page)" value={stats.totalHours} accent="#F9BC06" /></Grid>
      </Grid>

      <SectionCard
        actions={[
          <TextField
            key="s" size="small" placeholder="Search employee or task…"
            value={search} onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
            sx={{ width: 280 }}
          />,
        ]}
      >
        {loading ? (
          <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
        ) : filtered.length === 0 ? (
          <EmptyState title="No timesheets" subtitle="No team members have submitted timesheets." />
        ) : (
          <Stack spacing={1.5}>
            {filtered.map((t) => {
              const isOpen = !!expanded[t._id];
              const hrs = (t.taskDetails || []).reduce((s, x) => s + (parseFloat(x.duration) || 0), 0);
              return (
                <Box key={t._id} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, overflow: "hidden" }}>
                  <Stack
                    direction="row" alignItems="center" spacing={2}
                    onClick={() => setExpanded((e) => ({ ...e, [t._id]: !e[t._id] }))}
                    sx={{ p: 2, cursor: "pointer", "&:hover": { bgcolor: "action.hover" } }}
                  >
                    <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40 }}>
                      {(t.employeeName || "U").slice(0, 1).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                        {t.employeeName || t.employeeid}
                        <Chip label={t.employeeid} size="small" sx={{ ml: 1, height: 18, fontSize: 10 }} />
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                        {new Date(t.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                        {" "} • {t.taskDetails?.length || 0} task(s)
                      </Typography>
                    </Box>
                    <Chip label={`${hrs.toFixed(1)} hrs`} sx={{ bgcolor: hrs >= 8 ? "#EDFAF2" : "#FEFCE8", color: hrs >= 8 ? "#39C645" : "#CA8A04", fontWeight: 700 }} />
                    {statusChip(t.status)}
                    {(t.status === "Pending" || t.status === "Resubmitted") && (
                      <Stack direction="row" spacing={0.5} onClick={(e) => e.stopPropagation()}>
                        <IconButton size="small" color="success" title="Approve" onClick={() => approveTimesheet(t)}><CheckIcon fontSize="small" /></IconButton>
                        <IconButton size="small" color="error" title="Reject" onClick={() => setRejectTarget(t)}><CloseIcon fontSize="small" /></IconButton>
                      </Stack>
                    )}
                    <IconButton size="small">{isOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}</IconButton>
                  </Stack>
                  <Collapse in={isOpen} timeout="auto" unmountOnExit>
                    <Box sx={{ borderTop: "1px solid", borderColor: "divider", bgcolor: "background.default" }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Task</TableCell>
                            <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Project</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Hours</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(t.taskDetails || []).map((task) => (
                            <TableRow key={task._id} hover>
                              <TableCell sx={{ fontSize: 13, fontWeight: 600 }}>{task.taskName}</TableCell>
                              <TableCell sx={{ fontSize: 12, color: "text.secondary" }}>{task.project || "—"}</TableCell>
                              <TableCell align="right" sx={{ fontSize: 13, fontWeight: 700, color: "primary.main" }}>{parseFloat(task.duration || 0).toFixed(1)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Box>
                  </Collapse>
                </Box>
              );
            })}
          </Stack>
        )}

        {totalPages > 1 && (
          <Box display="flex" justifyContent="center" mt={3}>
            <Pagination count={totalPages} page={page} onChange={(_, p) => setPage(p)} color="primary" />
          </Box>
        )}
      </SectionCard>

      <Dialog open={!!rejectTarget} onClose={() => setRejectTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Reject timesheet</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Rejecting {rejectTarget?.employeeName || rejectTarget?.employeeid}'s timesheet for{" "}
              {rejectTarget?.date && new Date(rejectTarget.date).toLocaleDateString()}.
            </Typography>
            <TextField
              fullWidth multiline rows={3} label="Rejection reason (required)"
              value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
              helperText="Explain what needs to change before resubmission. This is sent to the employee."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectTarget(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={rejectTimesheet}>Reject</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
