import React, { useEffect, useMemo, useState } from "react"; // useMemo used in ManageMembersDialog
import {
  Autocomplete, Avatar, AvatarGroup, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, IconButton, MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import { toast } from "react-toastify";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import CloseIcon from "@mui/icons-material/Close";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { PageHeader, SectionCard, EmptyState, useConfirm } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";
import { useAuth } from "../../context/AuthContext";
import { TEAM_COLORS, teamColor } from "./pmUtils";

const TEAM_TYPES = [
  { v: "mechanical", l: "Mechanical" },
  { v: "hardware", l: "Hardware" },
  { v: "firmware", l: "Firmware" },
  { v: "software", l: "Software" },
  { v: "datascience", l: "Data Science" },
  { v: "ml", l: "ML / AI" },
  { v: "qa", l: "Quality Assurance" },
  { v: "product", l: "Product" },
  { v: "design", l: "Design" },
  { v: "devops", l: "DevOps" },
  { v: "operations", l: "Operations" },
  { v: "hr", l: "HR" },
  { v: "other", l: "Other" },
];

export default function TeamsPage() {
  const confirm = useConfirm();
  const { hasRole } = useAuth();
  const canManage = hasRole("admin", "hr", "manager");
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [managingMembers, setManagingMembers] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [tm, em] = await Promise.all([
        api.get(endpoints.pm.teams),
        api.get(endpoints.employees.list),
      ]);
      setTeams(tm.data?.teams || []);
      setEmployees(Array.isArray(em.data) ? em.data : em.data?.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const remove = async (team) => {
    const ok = await confirm({ title: `Archive team ${team.code}?`, description: "The team is hidden but not permanently deleted.", confirmText: "Archive", danger: true });
    if (!ok) return;
    try {
      await api.delete(endpoints.pm.teamById(team._id));
      toast.success("Team archived");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Teams"
        subtitle="Cross-functional teams that execute projects"
        icon={<GroupsOutlinedIcon />}
        actions={canManage ? [
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setEditing({})}>New Team</Button>,
        ] : undefined}
      />

      {loading ? (
        <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
      ) : teams.length === 0 ? (
        <SectionCard>
          <EmptyState
            icon={<GroupsOutlinedIcon />}
            title="No teams yet"
            subtitle="Create a team for each functional area — mechanical, hardware, software, data science, etc."
            action={canManage && <Button variant="contained" startIcon={<AddIcon />} onClick={() => setEditing({})}>Add Team</Button>}
          />
        </SectionCard>
      ) : (
        <Grid container spacing={2}>
          {teams.map((t) => (
            <Grid item xs={12} sm={6} md={4} key={t._id}>
              <Box sx={{ borderRadius: 3, overflow: "hidden", border: "1px solid", borderColor: "divider", bgcolor: "background.paper", transition: "all 0.2s", "&:hover": { transform: "translateY(-2px)", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" } }}>
                <Box sx={{ height: 5, bgcolor: t.color || teamColor(t.type) }} />
                <Box sx={{ p: 2.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Chip label={t.code} size="small" sx={{ height: 20, fontSize: 11, fontFamily: "monospace", fontWeight: 700, bgcolor: `${t.color || teamColor(t.type)}20`, color: t.color || teamColor(t.type), mb: 0.5 }} />
                      <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{t.name}</Typography>
                      <Typography sx={{ fontSize: 11, color: "text.secondary", textTransform: "capitalize" }}>{t.type.replace("_", " ")}</Typography>
                    </Box>
                    {canManage && (
                      <Stack direction="row" spacing={0.5}>
                        <IconButton size="small" onClick={() => setEditing(t)}><EditOutlinedIcon fontSize="small" /></IconButton>
                        <IconButton size="small" color="error" onClick={() => remove(t)}><DeleteOutlineOutlinedIcon fontSize="small" /></IconButton>
                      </Stack>
                    )}
                  </Stack>
                  {t.description && (
                    <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 2 }}>{t.description}</Typography>
                  )}
                  {t.lead && (
                    <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                      <Avatar src={t.lead.profilePicture} sx={{ width: 24, height: 24, fontSize: 11, bgcolor: "primary.main" }}>
                        {(t.lead.name || "U").slice(0, 1).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography sx={{ fontSize: 10, color: "text.secondary", fontWeight: 600, textTransform: "uppercase" }}>Lead</Typography>
                        <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{t.lead.name}</Typography>
                      </Box>
                    </Stack>
                  )}
                  <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
                    <AvatarGroup max={5} sx={{ "& .MuiAvatar-root": { width: 26, height: 26, fontSize: 10, border: "2px solid #fff" } }}>
                      {(t.members || []).map((m) => (
                        <Avatar key={m.employeeid} src={m.profilePicture} sx={{ bgcolor: t.color || teamColor(t.type) }}>
                          {(m.name || "U").slice(0, 1).toUpperCase()}
                        </Avatar>
                      ))}
                    </AvatarGroup>
                    <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{t.memberCount} members</Typography>
                  </Stack>
                  {canManage && (
                    <Button fullWidth size="small" variant="outlined" startIcon={<PersonAddAlt1OutlinedIcon />} onClick={() => setManagingMembers(t)}>
                      Manage members
                    </Button>
                  )}
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      )}

      {editing && (
        <TeamFormDialog team={editing} onClose={(reload) => { setEditing(null); if (reload) load(); }} employees={employees} />
      )}
      {managingMembers && (
        <ManageMembersDialog team={managingMembers} employees={employees} onClose={(reload) => { setManagingMembers(null); if (reload) load(); }} />
      )}
    </Box>
  );
}

function TeamFormDialog({ team, onClose, employees }) {
  const isEdit = !!team._id;
  const [form, setForm] = useState({
    name: team.name || "",
    code: team.code || "",
    type: team.type || "other",
    description: team.description || "",
    color: team.color || TEAM_COLORS.other,
    leadId: team.leadId || "",
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!form.name || !form.code) return toast.error("Name and code required");
    setSaving(true);
    try {
      if (isEdit) await api.put(endpoints.pm.teamById(team._id), form);
      else await api.post(endpoints.pm.teams, form);
      toast.success(isEdit ? "Team updated" : "Team created");
      onClose(true);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally { setSaving(false); }
  };

  return (
    <Dialog open onClose={() => onClose()} maxWidth="sm" fullWidth>
      <DialogTitle>{isEdit ? "Edit Team" : "New Team"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Stack direction="row" spacing={1.5}>
            <TextField fullWidth label="Code *" placeholder="e.g. SW, HW, DS" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} inputProps={{ maxLength: 8 }} />
            <TextField fullWidth label="Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </Stack>
          <TextField select fullWidth label="Type" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value, color: TEAM_COLORS[e.target.value] || f.color }))}>
            {TEAM_TYPES.map((t) => <MenuItem key={t.v} value={t.v}>{t.l}</MenuItem>)}
          </TextField>
          <TextField fullWidth multiline minRows={2} label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <Stack direction="row" spacing={1.5}>
            <TextField fullWidth select label="Team Lead" value={form.leadId} onChange={(e) => setForm((f) => ({ ...f, leadId: e.target.value }))}>
              <MenuItem value="">Unassigned</MenuItem>
              {employees.map((e) => <MenuItem key={e.employeeid} value={e.employeeid}>{e.name} ({e.employeeid})</MenuItem>)}
            </TextField>
            <TextField fullWidth label="Color" type="color" value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} InputLabelProps={{ shrink: true }} sx={{ maxWidth: 120 }} />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onClose()}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={saving}>{saving ? <CircularProgress size={16} /> : isEdit ? "Save" : "Create"}</Button>
      </DialogActions>
    </Dialog>
  );
}

function ManageMembersDialog({ team, employees, onClose }) {
  const [currentMembers, setCurrentMembers] = useState(team.memberIds || []);
  const [addId, setAddId] = useState("");
  const [saving, setSaving] = useState(false);

  const memberMap = useMemo(
    () => Object.fromEntries(employees.map((e) => [e.employeeid, e])),
    [employees]
  );

  const add = async () => {
    if (!addId || currentMembers.includes(addId)) return;
    setSaving(true);
    try {
      await api.post(endpoints.pm.teamMembers(team._id), { employeeId: addId });
      setCurrentMembers([...currentMembers, addId]);
      setAddId("");
    } catch (err) { toast.error(extractErrorMessage(err)); }
    finally { setSaving(false); }
  };

  const remove = async (eid) => {
    setSaving(true);
    try {
      await api.delete(endpoints.pm.teamMemberById(team._id, eid));
      setCurrentMembers(currentMembers.filter((m) => m !== eid));
    } catch (err) { toast.error(extractErrorMessage(err)); }
    finally { setSaving(false); }
  };

  const available = employees.filter((e) => !currentMembers.includes(e.employeeid));

  return (
    <Dialog open onClose={() => onClose(true)} maxWidth="sm" fullWidth>
      <DialogTitle>Manage Members — {team.name}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Stack direction="row" spacing={1}>
            <TextField select fullWidth size="small" value={addId} onChange={(e) => setAddId(e.target.value)} label="Add member">
              <MenuItem value="">Select employee…</MenuItem>
              {available.map((e) => <MenuItem key={e.employeeid} value={e.employeeid}>{e.name} ({e.employeeid})</MenuItem>)}
            </TextField>
            <Button variant="contained" onClick={add} disabled={!addId || saving}>Add</Button>
          </Stack>
          <Typography sx={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, color: "text.secondary" }}>
            Current members ({currentMembers.length})
          </Typography>
          <Stack spacing={1}>
            {currentMembers.map((id) => {
              const m = memberMap[id];
              if (!m) return null;
              return (
                <Stack key={id} direction="row" alignItems="center" spacing={1.5} sx={{ p: 1.25, borderRadius: 2, border: "1px solid", borderColor: "divider" }}>
                  <Avatar src={m.profilePicture} sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: 12 }}>
                    {(m.name || "U").slice(0, 1).toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{m.name}</Typography>
                    <Typography sx={{ fontSize: 11, color: "text.secondary" }}>{m.employeeid} • {m.role}</Typography>
                  </Box>
                  <IconButton size="small" color="error" onClick={() => remove(id)}><CloseIcon fontSize="small" /></IconButton>
                </Stack>
              );
            })}
            {currentMembers.length === 0 && (
              <Typography sx={{ fontSize: 12, color: "text.secondary", fontStyle: "italic", textAlign: "center", py: 2 }}>No members yet</Typography>
            )}
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={() => onClose(true)}>Done</Button>
      </DialogActions>
    </Dialog>
  );
}
