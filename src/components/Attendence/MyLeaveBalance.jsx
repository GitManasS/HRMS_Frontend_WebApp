import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Grid, LinearProgress, Stack, Typography } from "@mui/material";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, CardSkeleton } from "../ui";

export default function MyLeaveBalance() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(endpoints.attendanceAdv.myLeaveBalance);
        setRows(res.data.data || []);
      } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
    })();
  }, []);

  return (
    <Box p={3}>
      <PageHeader title="My Leave Balance" subtitle="Accrued, used, and available days across leave types" icon={<BeachAccessIcon />} />
      <Grid container spacing={2}>
        {loading ? Array.from({ length: 4 }).map((_, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}><CardSkeleton /></Grid>
        )) : rows.length === 0 ? (
          <Grid item xs={12}><Typography color="text.secondary">No leave types configured</Typography></Grid>
        ) : rows.map((r) => {
          const used = r.used || 0;
          const remaining = r.remaining || 0;
          const allotted = r.allotted || 0;
          const pct = allotted ? Math.min(100, (used / allotted) * 100) : 0;
          return (
            <Grid item xs={12} sm={6} md={3} key={r.name}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Typography variant="overline" color="text.secondary">{r.name}</Typography>
                  <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                    <Typography variant="h4" fontWeight={600}>{remaining}</Typography>
                    <Typography variant="body2" color="text.secondary">of {allotted}</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={pct} sx={{ mt: 1, height: 6, borderRadius: 1 }} />
                  <Stack direction="row" justifyContent="space-between" mt={1}>
                    <Typography variant="caption" color="text.secondary">Used: {used}</Typography>
                    {r.carryForwardEnabled && <Typography variant="caption" color="primary">Carry-forward</Typography>}
                    {r.encashable && <Typography variant="caption" color="success.main">Encashable</Typography>}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
