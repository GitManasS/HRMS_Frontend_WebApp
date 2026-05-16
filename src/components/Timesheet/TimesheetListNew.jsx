import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Button, Chip, CircularProgress, Collapse, IconButton, InputAdornment, MenuItem, Pagination,
  Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import api from "../../api/client";
import { PageHeader, SectionCard, StatCard, EmptyState, useConfirm } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";

export default function TimesheetListNew() {
  const nav = useNavigate();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [expanded, setExpanded] = useState({});
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/timesheet/logineduser?page=${page}&limit=10`);
      setRows(Array.isArray(res.data?.timesheets) ? res.data.timesheets : []);
      setTotal(res.data?.total || 0);
      setTotalPages(res.data?.pages || 1);
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setRows([]);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [page]);

  const totalHours = useMemo(
    () => rows.reduce((s, t) => s + (t.taskDetails || []).reduce((ss, x) => ss + (parseFloat(x.duration) || 0), 0), 0),
    [rows]
  );

  const totalTasks = rows.reduce((s, t) => s + (t.taskDetails?.length || 0), 0);

  const filtered = rows.filter((t) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (t.taskDetails || []).some((x) => (x.taskName || "").toLowerCase().includes(q));
  });

  const deleteTask = async (timesheetId, taskId) => {
    const ok = await confirm({ title: "Delete task?", description: "This cannot be undone.", confirmText: "Delete", danger: true });
    if (!ok) return;
    try {
      await api.delete(`/api/timesheet/delete/${timesheetId}/task/${taskId}`);
      toast.success("Task removed");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <PageHeader
        title="My Timesheets"
        subtitle="Your daily work log"
        icon={<AccessTimeOutlinedIcon />}
        actions={[
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => nav("/submit-timesheet")}>
            Log Time
          </Button>,
        ]}
      />

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 2, mb: 3 }}>
        <StatCard label="Total Entries" value={total} hint="All time" accent="#6C50BF" />
        <StatCard label="Tasks This Page" value={totalTasks} accent="#39C645" />
        <StatCard label="Hours This Page" value={totalHours.toFixed(1)} hint="Logged" accent="#F9BC06" />
      </Box>

      <SectionCard
        title="Entries"
        actions={[
          <TextField
            key="s" size="small" placeholder="Search task…"
            value={search} onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
            sx={{ width: 220 }}
          />,
        ]}
      >
        {loading ? (
          <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No timesheets yet"
            subtitle="Start logging your daily work to track your time."
            action={<Button variant="contained" startIcon={<AddIcon />} onClick={() => nav("/submit-timesheet")}>Log first entry</Button>}
          />
        ) : (
          <Stack spacing={1.5}>
            {filtered.map((t) => {
              const isOpen = !!expanded[t._id];
              const rowTotal = (t.taskDetails || []).reduce((s, x) => s + (parseFloat(x.duration) || 0), 0);
              return (
                <Box key={t._id} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, overflow: "hidden" }}>
                  <Stack
                    direction="row" alignItems="center" spacing={2}
                    onClick={() => setExpanded((e) => ({ ...e, [t._id]: !e[t._id] }))}
                    sx={{ p: 2, cursor: "pointer", "&:hover": { bgcolor: "action.hover" } }}
                  >
                    <Box
                      sx={{
                        minWidth: 56, textAlign: "center", borderRadius: 2,
                        bgcolor: "#F4EDFA", color: "primary.main", py: 1, px: 1.5, flexShrink: 0,
                      }}
                    >
                      <Typography sx={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>
                        {new Date(t.date).toLocaleDateString("en-IN", { month: "short" })}
                      </Typography>
                      <Typography sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1 }}>
                        {new Date(t.date).getDate()}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                        {new Date(t.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                        {t.taskDetails?.length || 0} task(s) logged
                      </Typography>
                    </Box>
                    <Chip label={`${rowTotal.toFixed(1)} hrs`} sx={{ bgcolor: rowTotal >= 8 ? "#EDFAF2" : "#FEFCE8", color: rowTotal >= 8 ? "#39C645" : "#CA8A04", fontWeight: 700 }} />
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
                            <TableCell align="right" sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(t.taskDetails || []).map((task) => (
                            <TableRow key={task._id} hover>
                              <TableCell sx={{ fontSize: 13, fontWeight: 600 }}>{task.taskName}</TableCell>
                              <TableCell sx={{ fontSize: 12, color: "text.secondary" }}>{task.project || "—"}</TableCell>
                              <TableCell align="right" sx={{ fontSize: 13, fontWeight: 700, color: "primary.main" }}>{parseFloat(task.duration || 0).toFixed(1)}</TableCell>
                              <TableCell align="right">
                                <IconButton size="small" onClick={(e) => { e.stopPropagation(); deleteTask(t._id, task._id); }} color="error">
                                  <DeleteOutlineOutlinedIcon fontSize="small" />
                                </IconButton>
                              </TableCell>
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
    </Box>
  );
}
