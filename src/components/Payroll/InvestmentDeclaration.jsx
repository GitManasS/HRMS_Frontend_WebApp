import React, { useEffect, useState } from "react";
import { Box, Button, Divider, Grid, IconButton, MenuItem, Stack, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, SectionCard, Money, StatusChip } from "../ui";

const SECTIONS_80C = ["PPF", "EPF", "ELSS", "LIC Premium", "Home Loan Principal", "Tuition Fees", "5-yr FD", "NSC", "Sukanya Samriddhi"];
const SECTIONS_80D = ["Self/Family Health Insurance", "Parent Health Insurance", "Preventive Health Checkup"];

function currentFY() {
  const d = new Date();
  const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  return `${y}-${y + 1}`;
}

export default function InvestmentDeclaration() {
  const [data, setData] = useState(null);
  const [fy, setFy] = useState(currentFY());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`${endpoints.payroll.declarationsMine}?financialYear=${fy}`);
      setData(res.data.data);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [fy]);

  const save = async (status) => {
    setSaving(true);
    try {
      const payload = { ...data, financialYear: fy, status: status || data.status };
      const res = await api.put(endpoints.payroll.declarationsMine, payload);
      setData(res.data.data);
      if (status === "submitted") {
        await api.post(endpoints.payroll.declarationsSubmit, { financialYear: fy });
      }
      toast.success(status === "submitted" ? "Declaration submitted" : "Saved as draft");
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setSaving(false); }
  };

  const addItem = (section, name = "") => {
    setData({ ...data, [section]: [...(data[section] || []), { section, name, declared: 0 }] });
  };
  const updateItem = (section, idx, patch) => {
    const arr = [...(data[section] || [])];
    arr[idx] = { ...arr[idx], ...patch };
    setData({ ...data, [section]: arr });
  };
  const removeItem = (section, idx) => {
    setData({ ...data, [section]: (data[section] || []).filter((_, i) => i !== idx) });
  };

  const sum = (section) => (data?.[section] || []).reduce((s, x) => s + (Number(x.declared) || 0), 0);

  if (loading || !data) return <Box p={4}>Loading declaration...</Box>;

  const editable = ["draft", "rejected"].includes(data.status);

  return (
    <Box p={3}>
      <PageHeader
        title="Investment Declaration (Form 12BB)"
        subtitle="Declare investments and exemptions for tax computation"
        icon={<AssignmentIcon />}
        actions={[
          <TextField key="fy" size="small" label="Financial Year" value={fy} onChange={(e) => setFy(e.target.value)} sx={{ width: 140 }} />,
          <StatusChip key="st" status={data.status} />,
        ]}
      />

      <Stack spacing={3}>
        <SectionCard title="HRA (House Rent Allowance)" subtitle="If you live in rented accommodation">
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <TextField size="small" select fullWidth label="City Type" disabled={!editable} value={data.hra?.city || "metro"}
                onChange={(e) => setData({ ...data, hra: { ...data.hra, city: e.target.value } })}>
                <MenuItem value="metro">Metro</MenuItem>
                <MenuItem value="non_metro">Non-Metro</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="number" label="Monthly Rent" disabled={!editable} value={data.hra?.rentPaidMonthly || 0} onChange={(e) => setData({ ...data, hra: { ...data.hra, rentPaidMonthly: Number(e.target.value) } })} /></Grid>
            <Grid item xs={12} sm={6}><TextField size="small" fullWidth label="Landlord Name" disabled={!editable} value={data.hra?.landlordName || ""} onChange={(e) => setData({ ...data, hra: { ...data.hra, landlordName: e.target.value } })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth label="Landlord PAN" disabled={!editable} value={data.hra?.landlordPan || ""} onChange={(e) => setData({ ...data, hra: { ...data.hra, landlordPan: e.target.value.toUpperCase() } })} helperText="Required if annual rent > 1 lakh" /></Grid>
            <Grid item xs={12} sm={9}><TextField size="small" fullWidth label="Landlord Address" disabled={!editable} value={data.hra?.landlordAddress || ""} onChange={(e) => setData({ ...data, hra: { ...data.hra, landlordAddress: e.target.value } })} /></Grid>
          </Grid>
        </SectionCard>

        <SectionCard title="Home Loan" subtitle="Interest and principal repayment">
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="number" label="Principal Repaid" disabled={!editable} value={data.homeLoan?.principalRepaid || 0} onChange={(e) => setData({ ...data, homeLoan: { ...data.homeLoan, principalRepaid: Number(e.target.value) } })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth type="number" label="Interest Paid" disabled={!editable} value={data.homeLoan?.interestPaid || 0} onChange={(e) => setData({ ...data, homeLoan: { ...data.homeLoan, interestPaid: Number(e.target.value) } })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth label="Lender" disabled={!editable} value={data.homeLoan?.lenderName || ""} onChange={(e) => setData({ ...data, homeLoan: { ...data.homeLoan, lenderName: e.target.value } })} /></Grid>
            <Grid item xs={6} sm={3}><TextField size="small" fullWidth label="Lender PAN" disabled={!editable} value={data.homeLoan?.lenderPan || ""} onChange={(e) => setData({ ...data, homeLoan: { ...data.homeLoan, lenderPan: e.target.value.toUpperCase() } })} /></Grid>
            <Grid item xs={12}><TextField size="small" fullWidth label="Property Address" disabled={!editable} value={data.homeLoan?.propertyAddress || ""} onChange={(e) => setData({ ...data, homeLoan: { ...data.homeLoan, propertyAddress: e.target.value } })} /></Grid>
          </Grid>
        </SectionCard>

        {[
          { key: "section80C", title: "Section 80C (Limit ₹1,50,000)", hints: SECTIONS_80C },
          { key: "section80D", title: "Section 80D - Medical Insurance", hints: SECTIONS_80D },
          { key: "section80CCD", title: "Section 80CCD(1B) - NPS (Limit ₹50,000)", hints: ["NPS Tier-1"] },
          { key: "section80E", title: "Section 80E - Education Loan Interest", hints: ["Education Loan Interest"] },
          { key: "section80G", title: "Section 80G - Donations", hints: ["Donation (50% / 100%)"] },
          { key: "otherExemptions", title: "Other Exemptions", hints: ["LTA", "Conveyance", "Medical Bills"] },
        ].map((sec) => (
          <SectionCard key={sec.key} title={sec.title}
            actions={editable ? [
              <Button key="add" size="small" startIcon={<AddIcon />} onClick={() => addItem(sec.key)}>Add Item</Button>,
            ] : undefined}
            subtitle={<>Total declared: <strong><Money amount={sum(sec.key)} digits={0} /></strong></>}
          >
            {(data[sec.key] || []).length === 0 ? (
              <Typography variant="body2" color="text.secondary">No items added</Typography>
            ) : (
              <Stack spacing={1.5}>
                {(data[sec.key] || []).map((it, idx) => (
                  <Stack key={idx} direction="row" spacing={1}>
                    <TextField size="small" sx={{ flex: 2 }} label="Item" disabled={!editable} value={it.name || ""} onChange={(e) => updateItem(sec.key, idx, { name: e.target.value })} select={!it.custom}>
                      {sec.hints.map((h) => <MenuItem key={h} value={h}>{h}</MenuItem>)}
                    </TextField>
                    <TextField size="small" sx={{ flex: 1 }} type="number" label="Amount" disabled={!editable} value={it.declared || 0} onChange={(e) => updateItem(sec.key, idx, { declared: Number(e.target.value) })} />
                    <TextField size="small" sx={{ flex: 2 }} label="Proof URL (optional)" disabled={!editable} value={it.proofUrl || ""} onChange={(e) => updateItem(sec.key, idx, { proofUrl: e.target.value })} />
                    {editable && <IconButton onClick={() => removeItem(sec.key, idx)}><DeleteIcon /></IconButton>}
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>
        ))}

        <Divider />
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button onClick={() => save("draft")} disabled={!editable || saving}>Save Draft</Button>
          <Button variant="contained" color="success" onClick={() => save("submitted")} disabled={!editable || saving}>Submit for Verification</Button>
        </Stack>
      </Stack>
    </Box>
  );
}
