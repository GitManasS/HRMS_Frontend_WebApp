import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem, Stack, Switch, FormControlLabel, TextField, Typography } from "@mui/material";
import FlightIcon from "@mui/icons-material/Flight";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, Money } from "../ui";

export default function TravelRequests() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(defaultForm());

  function defaultForm() {
    return {
      purpose: "", client: "", project: "",
      legs: [{ fromCity: "", toCity: "", travelDate: "", mode: "flight", classOfService: "economy", roundTrip: false }],
      needsAccommodation: false, accommodationNights: 0,
      estimatedBudget: 0, advanceRequested: 0,
    };
  }

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/travel-expense/travel/mine");
      setRows(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const addLeg = () => setForm({ ...form, legs: [...form.legs, { fromCity: "", toCity: "", travelDate: "", mode: "flight", classOfService: "economy" }] });
  const removeLeg = (idx) => setForm({ ...form, legs: form.legs.filter((_, i) => i !== idx) });
  const updateLeg = (idx, patch) => {
    const legs = [...form.legs]; legs[idx] = { ...legs[idx], ...patch };
    setForm({ ...form, legs });
  };

  const submit = async (asDraft) => {
    if (!form.purpose || !form.legs[0].fromCity) return toast.error("Purpose and at least one leg required");
    try {
      await api.post("/api/travel-expense/travel", { ...form, submit: !asDraft });
      toast.success(asDraft ? "Saved as draft" : "Travel request submitted");
      setOpen(false); setForm(defaultForm()); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "purpose", label: "Purpose", wrap: true },
    { field: "legs", label: "Route", render: (r) => r.legs?.map((l) => `${l.fromCity} → ${l.toCity}`).join("; ") },
    { field: "estimatedBudget", label: "Budget", align: "right", render: (r) => <Money amount={r.estimatedBudget} digits={0} /> },
    { field: "advanceRequested", label: "Advance", align: "right", render: (r) => <Money amount={r.advanceRequested} digits={0} /> },
    { field: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { field: "createdAt", label: "Requested", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <Box p={3}>
      <PageHeader title="My Travel Requests" subtitle="Business travel, accommodation, and advance requests" icon={<FlightIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => { setForm(defaultForm()); setOpen(true); }}>New Travel Request</Button>]} />

      <DataTable rows={rows} columns={columns} loading={loading} emptyTitle="No travel requests" emptyDescription="Submit your first business travel request"
        exportFilename="travel-requests.csv" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>New Travel Request</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}><TextField size="small" fullWidth label="Purpose of travel" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} /></Grid>
              <Grid item xs={6}><TextField size="small" fullWidth label="Client (optional)" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} /></Grid>
              <Grid item xs={6}><TextField size="small" fullWidth label="Project (optional)" value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} /></Grid>
            </Grid>

            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="subtitle2">Travel Legs</Typography>
                <Button size="small" startIcon={<AddIcon />} onClick={addLeg}>Add Leg</Button>
              </Stack>
              <Stack spacing={1.5} mt={1}>
                {form.legs.map((l, idx) => (
                  <Box key={idx} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                    <Grid container spacing={1}>
                      <Grid item xs={5}><TextField size="small" fullWidth label="From City" value={l.fromCity} onChange={(e) => updateLeg(idx, { fromCity: e.target.value })} /></Grid>
                      <Grid item xs={5}><TextField size="small" fullWidth label="To City" value={l.toCity} onChange={(e) => updateLeg(idx, { toCity: e.target.value })} /></Grid>
                      <Grid item xs={2}>
                        <IconButton size="small" color="error" onClick={() => removeLeg(idx)}><DeleteIcon /></IconButton>
                      </Grid>
                      <Grid item xs={4}><TextField size="small" fullWidth type="date" label="Travel Date" InputLabelProps={{ shrink: true }} value={l.travelDate} onChange={(e) => updateLeg(idx, { travelDate: e.target.value })} /></Grid>
                      <Grid item xs={4}><TextField select size="small" fullWidth label="Mode" value={l.mode} onChange={(e) => updateLeg(idx, { mode: e.target.value })}>
                        {["flight", "train", "bus", "cab", "own_vehicle"].map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                      </TextField></Grid>
                      <Grid item xs={4}><TextField select size="small" fullWidth label="Class" value={l.classOfService} onChange={(e) => updateLeg(idx, { classOfService: e.target.value })}>
                        {["economy", "premium_economy", "business", "first"].map((c) => <MenuItem key={c} value={c}>{c.replace("_", " ")}</MenuItem>)}
                      </TextField></Grid>
                    </Grid>
                  </Box>
                ))}
              </Stack>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={6}><FormControlLabel control={<Switch checked={form.needsAccommodation} onChange={(e) => setForm({ ...form, needsAccommodation: e.target.checked })} />} label="Accommodation needed" /></Grid>
              <Grid item xs={6}><TextField size="small" fullWidth type="number" label="Nights" value={form.accommodationNights} disabled={!form.needsAccommodation} onChange={(e) => setForm({ ...form, accommodationNights: Number(e.target.value) })} /></Grid>
              <Grid item xs={6}><TextField size="small" fullWidth type="number" label="Estimated Budget (₹)" value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: Number(e.target.value) })} /></Grid>
              <Grid item xs={6}><TextField size="small" fullWidth type="number" label="Advance Requested (₹)" value={form.advanceRequested} onChange={(e) => setForm({ ...form, advanceRequested: Number(e.target.value) })} /></Grid>
            </Grid>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => submit(true)}>Save Draft</Button>
          <Button variant="contained" onClick={() => submit(false)}>Submit for Approval</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
