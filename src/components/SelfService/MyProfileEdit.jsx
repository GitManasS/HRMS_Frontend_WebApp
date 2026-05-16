import React, { useEffect, useState } from "react";
import { Avatar, Box, Button, Divider, Grid, Stack, TextField, Typography } from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { toast } from "react-toastify";
import { apiGet, apiPut } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, SectionCard } from "../ui";

export default function MyProfileEdit() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await apiGet(endpoints.selfService.me);
      setProfile(res.data);
      setForm({
        contactNumber: res.data.contactNumber || "",
        dateOfBirth: res.data.dateOfBirth ? new Date(res.data.dateOfBirth).toISOString().slice(0, 10) : "",
        emergencyContact: res.data.emergencyContact || { name: "", relation: "", phone: "" },
        bankDetails: res.data.bankDetails || { accountNumber: "", ifsc: "", bankName: "", accountHolder: "" },
        panNumber: res.data.panNumber || "",
        aadharNumber: res.data.aadharNumber || "",
        skills: (res.data.skills || []).join(", "),
      });
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        skills: String(form.skills || "").split(",").map((s) => s.trim()).filter(Boolean),
      };
      const res = await apiPut(endpoints.selfService.me, payload);
      setProfile(res.data);
      toast.success("Profile updated");
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setSaving(false); }
  };

  if (!profile) return <Box p={4}>Loading...</Box>;

  return (
    <Box p={3}>
      <PageHeader title="My Profile" subtitle="Manage your personal details and contact info" icon={<AccountCircleIcon />} />

      <Stack spacing={3}>
        <SectionCard title="Personal Information" subtitle="Your core details (managed by HR)">
          <Stack direction="row" spacing={3} alignItems="center" mb={2}>
            <Avatar src={profile.profilePicture} sx={{ width: 72, height: 72, bgcolor: "primary.main", fontSize: 28 }}>
              {(profile.name || "U").slice(0, 1).toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="h6">{profile.name}</Typography>
              <Typography color="text.secondary">{profile.designation || profile.role} • {profile.employeeid}</Typography>
              <Typography variant="caption" color="text.secondary">{profile.email}</Typography>
            </Box>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Department" value={profile.department || ""} disabled /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Manager" value={profile.manager || ""} disabled /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Date of Joining" value={profile.dateOfJoining ? new Date(profile.dateOfJoining).toLocaleDateString() : ""} disabled /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Work Mode" value={profile.workMode || ""} disabled /></Grid>
          </Grid>
        </SectionCard>

        <SectionCard title="Contact & Personal" subtitle="You can edit these fields">
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Contact Number" value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth type="date" label="Date of Birth" InputLabelProps={{ shrink: true }} value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="PAN Number" value={form.panNumber} onChange={(e) => setForm({ ...form, panNumber: e.target.value.toUpperCase() })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Aadhar Number" value={form.aadharNumber} onChange={(e) => setForm({ ...form, aadharNumber: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField size="small" fullWidth label="Skills (comma-separated)" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} helperText="e.g. React, Node.js, AWS" /></Grid>
          </Grid>
        </SectionCard>

        <SectionCard title="Emergency Contact" subtitle="Someone we can reach in case of emergency">
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}><TextField size="small" fullWidth label="Name" value={form.emergencyContact?.name || ""} onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, name: e.target.value } })} /></Grid>
            <Grid item xs={12} sm={4}><TextField size="small" fullWidth label="Relation" value={form.emergencyContact?.relation || ""} onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, relation: e.target.value } })} /></Grid>
            <Grid item xs={12} sm={4}><TextField size="small" fullWidth label="Phone" value={form.emergencyContact?.phone || ""} onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, phone: e.target.value } })} /></Grid>
          </Grid>
        </SectionCard>

        <SectionCard title="Bank Details" subtitle="For salary disbursement">
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Account Holder Name" value={form.bankDetails?.accountHolder || ""} onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, accountHolder: e.target.value } })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Bank Name" value={form.bankDetails?.bankName || ""} onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, bankName: e.target.value } })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Account Number" value={form.bankDetails?.accountNumber || ""} onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, accountNumber: e.target.value } })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="IFSC Code" value={form.bankDetails?.ifsc || ""} onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, ifsc: e.target.value.toUpperCase() } })} /></Grid>
          </Grid>
        </SectionCard>

        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button onClick={load}>Reset</Button>
          <Button variant="contained" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
        </Stack>
      </Stack>
    </Box>
  );
}
