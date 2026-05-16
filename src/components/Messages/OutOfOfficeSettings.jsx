import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, FormControlLabel, Grid, Stack, Switch, TextField, Typography,
} from "@mui/material";
import OutboxIcon from "@mui/icons-material/Outbox";
import SaveIcon from "@mui/icons-material/Save";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader } from "../ui";

export default function OutOfOfficeSettings() {
  const [ooo, setOoo] = useState({
    enabled: false, startDate: "", endDate: "",
    autoReplyMessage: "", delegateId: "", signature: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.messagesExt.outOfOffice);
      const d = res.data?.data || {};
      setOoo({
        enabled: d.enabled || false,
        startDate: d.startDate ? new Date(d.startDate).toISOString().slice(0, 10) : "",
        endDate: d.endDate ? new Date(d.endDate).toISOString().slice(0, 10) : "",
        autoReplyMessage: d.autoReplyMessage || "",
        delegateId: d.delegateId || "",
        signature: d.signature || "",
      });
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.put(endpoints.messagesExt.outOfOffice, ooo);
      toast.success("Out-of-office settings saved");
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setSaving(false); }
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Out of Office"
        subtitle="Auto-reply to incoming messages + delegate to a backup"
        icon={<OutboxIcon />}
        actions={[
          <Button key="save" variant="contained" startIcon={<SaveIcon />} onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>,
        ]}
      />

      {!loading && ooo.enabled && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Auto-reply is <b>active</b>
          {ooo.endDate && ` until ${new Date(ooo.endDate).toLocaleDateString()}`}.
          Senders will receive your auto-reply message.
        </Alert>
      )}

      <Card>
        <CardContent>
          <FormControlLabel
            control={<Switch checked={ooo.enabled} onChange={(e) => setOoo({ ...ooo, enabled: e.target.checked })} />}
            label={<Typography variant="h6">{ooo.enabled ? "Out of office — ON" : "Out of office — OFF"}</Typography>}
          />
          <Stack spacing={2} sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="date" label="Start date" InputLabelProps={{ shrink: true }}
                  value={ooo.startDate} onChange={(e) => setOoo({ ...ooo, startDate: e.target.value })} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="date" label="End date" InputLabelProps={{ shrink: true }}
                  value={ooo.endDate} onChange={(e) => setOoo({ ...ooo, endDate: e.target.value })} />
              </Grid>
            </Grid>
            <TextField fullWidth multiline rows={4} label="Auto-reply message"
              placeholder="I'm out of office until March 15. For urgent HR matters please contact [delegate] at [email]."
              value={ooo.autoReplyMessage} onChange={(e) => setOoo({ ...ooo, autoReplyMessage: e.target.value })} />
            <TextField fullWidth label="Delegate employee ID"
              helperText="Messages can be forwarded to this person while you're away"
              value={ooo.delegateId} onChange={(e) => setOoo({ ...ooo, delegateId: e.target.value })} />
            <TextField fullWidth multiline rows={2} label="Email signature (optional)"
              value={ooo.signature} onChange={(e) => setOoo({ ...ooo, signature: e.target.value })}
              placeholder="Regards,&#10;Your Name&#10;Designation · Company" />
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
