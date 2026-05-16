import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete, Box, Button, Chip, CircularProgress, Grid, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { PageHeader, SectionCard, StatCard, EmptyState, StatusChip } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";

const hoursOf = (w) => w ? (w.hours || 0) + (w.minutes || 0) / 60 + (w.seconds || 0) / 3600 : 0;
const formatHrs = (w) => w ? `${w.hours || 0}h ${w.minutes || 0}m` : "—";
const classify = (h) => h >= 8 ? "present" : h >= 4 ? "half-day" : h > 0 ? "insufficient" : "absent";

export default function AdminAttendanceLookupNew() {
  const [employees, setEmployees] = useState([]);
  const [selected, setSelected] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    api.get(endpoints.employees.list)
      .then((res) => setEmployees(Array.isArray(res.data) ? res.data : res.data?.data || []))
      .catch(() => setEmployees([]));
  }, []);

  const opts = useMemo(
    () => employees.map((e) => ({ id: e.employeeid, label: `${e.name} (${e.employeeid})`, ref: e })),
    [employees]
  );

  const fetch = async () => {
    if (!selected) return toast.error("Select an employee");
    if (!fromDate || !toDate) return toast.error("Pick both dates");
    setLoading(true);
    setSearched(true);
    try {
      const res = await api.get(`/api/attendance/employee/${selected.id}`);
      const all = Array.isArray(res.data) ? res.data : [];
      const from = new Date(fromDate); from.setHours(0, 0, 0, 0);
      const to = new Date(toDate); to.setHours(23, 59, 59, 999);
      const filtered = all.filter((r) => {
        const d = new Date(r.checkInTime);
        return d >= from && d <= to;
      });
      setRecords(filtered.sort((a, b) => new Date(b.checkInTime) - new Date(a.checkInTime)));
    } catch (err) {
      if (err.response?.status === 404) setRecords([]);
      else toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  };

  const summary = useMemo(() => {
    let present = 0, half = 0, absent = 0, totalHours = 0;
    records.forEach((r) => {
      const h = hoursOf(r.workingHours);
      totalHours += h;
      const c = classify(h);
      if (c === "present") present += 1;
      else if (c === "half-day") half += 1;
      else absent += 1;
    });
    return { present, half, absent, total: records.length, totalHours: totalHours.toFixed(1) };
  }, [records]);

  const exportCsv = () => {
    if (records.length === 0) return;
    const rows = [["Date", "Day", "Check In", "Check Out", "Hours", "Status", "Source"]];
    records.forEach((r) => {
      const d = new Date(r.checkInTime);
      const h = hoursOf(r.workingHours);
      rows.push([
        d.toLocaleDateString("en-IN"),
        d.toLocaleDateString("en-IN", { weekday: "short" }),
        d.toLocaleTimeString("en-IN"),
        r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString("en-IN") : "",
        formatHrs(r.workingHours),
        classify(h),
        r.checkInSource === "outside" ? "Outside geofence" : "Onsite",
      ]);
    });
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `attendance-${selected?.id || "unknown"}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Attendance Lookup"
        subtitle="Review attendance history for any employee"
        icon={<FactCheckOutlinedIcon />}
      />

      <SectionCard sx={{ mb: 3 }} accent="#6C50BF">
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <Autocomplete
              size="small" options={opts}
              value={selected} onChange={(_, v) => setSelected(v)}
              getOptionLabel={(o) => o?.label || ""}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              renderInput={(p) => <TextField {...p} label="Select Employee" placeholder="Search by name or ID" InputProps={{ ...p.InputProps, startAdornment: (<><BadgeOutlinedIcon fontSize="small" sx={{ ml: 0.5, mr: 0.5, color: "text.secondary" }} />{p.InputProps.startAdornment}</>) }} />}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField fullWidth size="small" type="date" label="From" InputLabelProps={{ shrink: true }} value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField fullWidth size="small" type="date" label="To" InputLabelProps={{ shrink: true }} value={toDate} onChange={(e) => setToDate(e.target.value)} inputProps={{ min: fromDate }} />
          </Grid>
          <Grid item xs={12} md={1}>
            <Button fullWidth variant="contained" startIcon={<SearchIcon />} onClick={fetch} disabled={loading}>
              {loading ? <CircularProgress size={16} color="inherit" /> : "Go"}
            </Button>
          </Grid>
        </Grid>
      </SectionCard>

      {searched && !loading && (
        <Grid container spacing={2} mb={3}>
          <Grid item xs={6} md={3}><StatCard label="Total Days" value={summary.total} accent="#6C50BF" /></Grid>
          <Grid item xs={6} md={3}><StatCard label="Present" value={summary.present} hint="≥ 8 hrs" accent="#39C645" /></Grid>
          <Grid item xs={6} md={3}><StatCard label="Half Days" value={summary.half} hint="4–8 hrs" accent="#F9BC06" /></Grid>
          <Grid item xs={6} md={3}><StatCard label="Total Hours" value={summary.totalHours} hint="Hours worked" accent="#5C85FF" /></Grid>
        </Grid>
      )}

      {searched && (
        <SectionCard
          title="Attendance Records"
          subtitle={selected ? `${selected.label}` : ""}
          actions={records.length > 0 ? [<Button key="e" variant="outlined" size="small" onClick={exportCsv}>Export CSV</Button>] : []}
        >
          {loading ? (
            <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
          ) : records.length === 0 ? (
            <EmptyState title="No records found" subtitle="No attendance matched the selected range." />
          ) : (
            <Box sx={{ overflowX: "auto" }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Day</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Check-In</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Check-Out</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Worked</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Notes</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {records.map((r) => {
                    const d = new Date(r.checkInTime);
                    const h = hoursOf(r.workingHours);
                    const status = classify(h);
                    const outsideIn = r.checkInSource === "outside";
                    const outsideOut = r.checkOutSource === "outside";
                    return (
                      <TableRow key={r._id} hover>
                        <TableCell sx={{ fontSize: 13, fontWeight: 600 }}>{d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</TableCell>
                        <TableCell sx={{ fontSize: 12, color: "text.secondary" }}>{d.toLocaleDateString("en-IN", { weekday: "short" })}</TableCell>
                        <TableCell sx={{ fontSize: 13 }}>
                          {d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                          {outsideIn && <Chip label="Outside" size="small" sx={{ ml: 0.75, height: 18, fontSize: 10, bgcolor: "#FEE8EE", color: "#CC3366" }} />}
                        </TableCell>
                        <TableCell sx={{ fontSize: 13 }}>
                          {r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—"}
                          {outsideOut && <Chip label="Outside" size="small" sx={{ ml: 0.75, height: 18, fontSize: 10, bgcolor: "#FEE8EE", color: "#CC3366" }} />}
                        </TableCell>
                        <TableCell sx={{ fontSize: 13, fontWeight: 600 }}>{formatHrs(r.workingHours)}</TableCell>
                        <TableCell><StatusChip status={status} /></TableCell>
                        <TableCell sx={{ fontSize: 12, color: "text.secondary", maxWidth: 280 }}>
                          {[r.checkInLocation && `In: ${r.checkInLocation}`, r.checkOutLocation && `Out: ${r.checkOutLocation}`, r.checkInReason, r.checkOutReason].filter(Boolean).join(" • ") || "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          )}
        </SectionCard>
      )}
    </Box>
  );
}
