import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, IconButton, MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import { toast } from "react-toastify";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { PageHeader, SectionCard, useConfirm } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const RECURRENCE_OPTS = [
  { v: "none", l: "One-time" },
  { v: "daily", l: "Daily" },
  { v: "weekly", l: "Weekly" },
  { v: "monthly", l: "Monthly" },
];

export default function CalendarViewNew() {
  const confirm = useConfirm();
  const [viewDate, setViewDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    name: "", time: "", endTime: "",
    date: new Date().toISOString().slice(0, 10),
    recurrence: "none", employees: [],
  });

  const load = async () => {
    setLoading(true);
    try {
      const [ev, em] = await Promise.all([
        api.get("/api/holidays/logineduser/events"),
        api.get(endpoints.employees.list),
      ]);
      setEvents(ev.data?.tasks || []);
      setEmployees(Array.isArray(em.data) ? em.data : em.data?.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const empOpts = useMemo(
    () => employees.map((e) => ({ id: e.employeeid, label: `${e.name} (${e.employeeid})` })),
    [employees]
  );

  const monthDays = useMemo(() => {
    const y = viewDate.getFullYear(), m = viewDate.getMonth();
    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(y, m, d));
    while (cells.length < 42) cells.push(null);
    return cells;
  }, [viewDate]);

  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      const key = new Date(e.date).toISOString().slice(0, 10);
      (map[key] ||= []).push(e);
    });
    return map;
  }, [events]);

  const openNew = (date) => {
    setEditing(null);
    setForm({
      name: "", time: "", endTime: "",
      date: date ? date.toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      recurrence: "none", employees: [],
    });
    setOpen(true);
  };

  const openEdit = (e) => {
    setEditing(e);
    setForm({
      name: e.name, time: e.time || "", endTime: e.endTime || "",
      date: new Date(e.date).toISOString().slice(0, 10),
      recurrence: e.recurrence || "none",
      employees: (e.employees || []).map((id) => empOpts.find((o) => o.id === id)).filter(Boolean),
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name) return toast.error("Event name required");
    try {
      const body = {
        name: form.name, time: form.time, endTime: form.endTime,
        date: form.date, recurrence: form.recurrence,
        employees: form.employees.map((e) => e.id),
      };
      if (editing) await api.put(`/api/holidays/tasks/${editing._id}`, body);
      else await api.post("/api/holidays/tasks", body);
      toast.success(editing ? "Event updated" : "Event created");
      setOpen(false);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const del = async (id) => {
    const ok = await confirm({ title: "Delete event?", danger: true, confirmText: "Delete" });
    if (!ok) return;
    try {
      await api.delete(`/api/holidays/tasks/${id}`);
      toast.success("Event deleted");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const isSameDay = (a, b) => a?.toDateString() === b?.toDateString();
  const today = new Date();

  return (
    <Box p={3}>
      <PageHeader
        title="Calendar"
        subtitle="Schedule and view upcoming events"
        icon={<CalendarMonthOutlinedIcon />}
        actions={[
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => openNew()}>
            New Event
          </Button>,
        ]}
      />

      <SectionCard>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Stack direction="row" spacing={1} alignItems="center">
            <IconButton onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}>
              <ChevronLeftIcon />
            </IconButton>
            <Typography sx={{ fontSize: 18, fontWeight: 700, minWidth: 200, textAlign: "center" }}>
              {MONTH_NAMES[viewDate.getMonth()]} {viewDate.getFullYear()}
            </Typography>
            <IconButton onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}>
              <ChevronRightIcon />
            </IconButton>
          </Stack>
          <Button size="small" onClick={() => setViewDate(new Date())}>Today</Button>
        </Stack>

        {loading ? (
          <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
        ) : (
          <>
            <Grid container spacing={0.5}>
              {DAY_NAMES.map((d) => (
                <Grid item xs={12 / 7} key={d}>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "text.secondary", textAlign: "center", py: 1 }}>
                    {d}
                  </Typography>
                </Grid>
              ))}
              {monthDays.map((date, i) => {
                const key = date?.toISOString().slice(0, 10);
                const dayEvents = date ? eventsByDate[key] || [] : [];
                const isToday = date && isSameDay(date, today);
                return (
                  <Grid item xs={12 / 7} key={i}>
                    <Box
                      onClick={() => date && openNew(date)}
                      sx={{
                        minHeight: 80, border: "1px solid", borderColor: isToday ? "primary.main" : "divider",
                        borderRadius: 1, p: 0.75, cursor: date ? "pointer" : "default",
                        bgcolor: date ? (isToday ? "#F4EDFA" : "background.paper") : "action.hover",
                        transition: "all 0.2s", "&:hover": date ? { borderColor: "primary.main" } : {},
                      }}
                    >
                      {date && (
                        <>
                          <Typography sx={{ fontSize: 12, fontWeight: isToday ? 800 : 600, color: isToday ? "primary.main" : "text.primary" }}>
                            {date.getDate()}
                          </Typography>
                          <Stack spacing={0.25} mt={0.5}>
                            {dayEvents.slice(0, 2).map((e) => (
                              <Chip
                                key={e._id} label={e.name} size="small"
                                onClick={(ev) => { ev.stopPropagation(); openEdit(e); }}
                                sx={{ height: 18, fontSize: 10, bgcolor: "primary.main", color: "#fff", "& .MuiChip-label": { px: 0.75 } }}
                              />
                            ))}
                            {dayEvents.length > 2 && (
                              <Typography sx={{ fontSize: 10, color: "text.secondary" }}>+{dayEvents.length - 2}</Typography>
                            )}
                          </Stack>
                        </>
                      )}
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          </>
        )}
      </SectionCard>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? "Edit Event" : "New Event"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField fullWidth label="Event Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            <TextField fullWidth type="date" label="Date" InputLabelProps={{ shrink: true }} value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
            <Stack direction="row" spacing={1}>
              <TextField fullWidth type="time" label="Start" InputLabelProps={{ shrink: true }} value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
              <TextField fullWidth type="time" label="End" InputLabelProps={{ shrink: true }} value={form.endTime} onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))} />
            </Stack>
            <TextField fullWidth select label="Recurrence" value={form.recurrence} onChange={(e) => setForm((f) => ({ ...f, recurrence: e.target.value }))}>
              {RECURRENCE_OPTS.map((o) => <MenuItem key={o.v} value={o.v}>{o.l}</MenuItem>)}
            </TextField>
            <Autocomplete
              multiple options={empOpts}
              value={form.employees}
              onChange={(_, v) => setForm((f) => ({ ...f, employees: v }))}
              getOptionLabel={(o) => o.label}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              renderInput={(p) => <TextField {...p} label="Invite employees" placeholder="Type to search" />}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          {editing && (
            <Button color="error" startIcon={<DeleteOutlineOutlinedIcon />} onClick={() => { setOpen(false); del(editing._id); }} sx={{ mr: "auto" }}>
              Delete
            </Button>
          )}
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={!form.name}>{editing ? "Update" : "Create"}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
