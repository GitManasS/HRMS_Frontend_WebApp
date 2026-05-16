import React, { useEffect, useState } from "react";
import { Box, Button, Grid, Stack, TextField, Typography } from "@mui/material";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, SectionCard, Money, StatusChip } from "../ui";

export default function FlexibleBenefits() {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(endpoints.payroll.fbpMine);
      setData(res.data.data);
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };
  useEffect(() => { load(); }, []);

  const update = (idx, declared) => {
    const components = [...data.components];
    components[idx] = { ...components[idx], declared: Math.max(0, Math.min(Number(declared) || 0, components[idx].maxAnnualLimit || Infinity)) };
    setData({ ...data, components });
  };

  const save = async (status) => {
    setSaving(true);
    try {
      const res = await api.put(endpoints.payroll.fbpMine, { ...data, status });
      setData(res.data.data);
      toast.success(status === "submitted" ? "Submitted" : "Saved");
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setSaving(false); }
  };

  if (!data) return <Box p={4}>Loading...</Box>;

  const editable = data.status !== "approved";
  const totalDeclared = data.components.reduce((s, c) => s + (Number(c.declared) || 0), 0);
  const totalLimit = data.components.reduce((s, c) => s + (c.maxAnnualLimit || 0), 0);

  return (
    <Box p={3}>
      <PageHeader
        title="Flexible Benefits Plan (FBP)"
        subtitle="Allocate your flexi pay across tax-efficient components"
        icon={<CardGiftcardIcon />}
        actions={[<StatusChip key="st" status={data.status} />]}
      />

      <SectionCard title={`FY ${data.financialYear}`} subtitle={<>Total declared: <b><Money amount={totalDeclared} digits={0} /></b> / Limit: <Money amount={totalLimit} digits={0} /></>}>
        <Grid container spacing={2}>
          {data.components.map((c, idx) => (
            <Grid item xs={12} sm={6} md={4} key={c._id || c.code}>
              <Box sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight={600}>{c.label}</Typography>
                <Typography variant="caption" color="text.secondary">Annual limit: <Money amount={c.maxAnnualLimit} digits={0} /></Typography>
                <TextField fullWidth size="small" type="number" sx={{ mt: 1 }} label="Declared" disabled={!editable} value={c.declared || 0}
                  onChange={(e) => update(idx, e.target.value)} />
              </Box>
            </Grid>
          ))}
        </Grid>
      </SectionCard>

      <Stack direction="row" spacing={2} justifyContent="flex-end" mt={3}>
        <Button onClick={() => save("draft")} disabled={!editable || saving}>Save Draft</Button>
        <Button variant="contained" color="success" onClick={() => save("submitted")} disabled={!editable || saving}>Submit</Button>
      </Stack>
    </Box>
  );
}
