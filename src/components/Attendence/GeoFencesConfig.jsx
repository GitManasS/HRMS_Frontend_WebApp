import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Stack, Switch, FormControlLabel, TextField } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, useConfirm } from "../ui";

export default function GeoFencesConfig() {
  const [fences, setFences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", centerLat: "", centerLng: "", radiusMeters: 200, address: "", active: true });
  const confirm = useConfirm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.attendanceAdv.geoFences);
      setFences(res.data.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const useMyLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (p) => setForm((f) => ({ ...f, centerLat: p.coords.latitude.toFixed(6), centerLng: p.coords.longitude.toFixed(6) })),
      () => toast.error("Could not access location")
    );
  };

  const save = async () => {
    if (!form.name || !form.centerLat || !form.centerLng) return toast.error("Name and location required");
    try {
      await api.put(endpoints.attendanceAdv.geoFences, { ...form, centerLat: Number(form.centerLat), centerLng: Number(form.centerLng) });
      toast.success("Saved"); setOpen(false); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const remove = async (row) => {
    const ok = await confirm({ title: "Delete fence?", message: row.name, destructive: true });
    if (!ok) return;
    try {
      await api.delete(endpoints.attendanceAdv.geoFenceById(row._id));
      toast.success("Deleted"); load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const columns = [
    { field: "name", label: "Name" },
    { field: "address", label: "Address", render: (r) => r.address || "—", wrap: true },
    { field: "radiusMeters", label: "Radius (m)", align: "right" },
    { field: "centerLat", label: "Coordinates", render: (r) => `${r.centerLat}, ${r.centerLng}` },
    { field: "active", label: "Active", render: (r) => r.active ? "✓" : "—" },
    {
      label: "Actions", sortable: false, exportable: false,
      render: (r) => (
        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); setForm({ ...r }); setOpen(true); }}><EditIcon fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); remove(r); }}><DeleteIcon fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box p={3}>
      <PageHeader title="Geo-Fences" subtitle="Office locations with radius-based check-in validation" icon={<LocationOnIcon />}
        actions={[<Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => { setForm({ name: "", centerLat: "", centerLng: "", radiusMeters: 200, address: "", active: true }); setOpen(true); }}>Add Fence</Button>]} />

      <DataTable rows={fences} columns={columns} loading={loading}
        emptyTitle="No geo-fences set" emptyDescription="Create fences for office locations to enforce on-site check-in"
        exportFilename="geo-fences.csv" />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{form._id ? "Edit" : "New"} Geo-Fence</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12}><TextField size="small" fullWidth label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField size="small" fullWidth label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField size="small" fullWidth label="Latitude" value={form.centerLat} onChange={(e) => setForm({ ...form, centerLat: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField size="small" fullWidth label="Longitude" value={form.centerLng} onChange={(e) => setForm({ ...form, centerLng: e.target.value })} /></Grid>
            <Grid item xs={6}><Button size="small" startIcon={<MyLocationIcon />} onClick={useMyLocation}>Use my location</Button></Grid>
            <Grid item xs={6}><TextField size="small" fullWidth type="number" label="Radius (meters)" value={form.radiusMeters} onChange={(e) => setForm({ ...form, radiusMeters: Number(e.target.value) })} /></Grid>
            <Grid item xs={12}><FormControlLabel control={<Switch checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />} label="Active" /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
