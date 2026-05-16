import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Grid, LinearProgress, Stack, Typography } from "@mui/material";
import InsightsIcon from "@mui/icons-material/Insights";
import TimelineIcon from "@mui/icons-material/Timeline";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, StatCard } from "../ui";

export default function RecruitmentAnalytics() {
  const [funnel, setFunnel] = useState({ total: 0, byStage: [] });
  const [tth, setTth] = useState({ averageDays: 0, totalHired: 0, details: [] });
  const [load, setLoad] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [fRes, tRes, lRes] = await Promise.all([
        api.get(endpoints.recruitmentExt.funnelAnalytics),
        api.get(endpoints.recruitmentExt.timeToHire),
        api.get(endpoints.recruitmentExt.interviewerLoad),
      ]);
      setFunnel(fRes.data?.data || { total: 0, byStage: [] });
      setTth(tRes.data?.data || { averageDays: 0, totalHired: 0, details: [] });
      setLoad(lRes.data?.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); } finally { setLoading(false); }
  };
  useEffect(() => { fetchAll(); }, []);

  const conversionRate = funnel.total
    ? Math.round(((funnel.byStage.find((s) => s.stage === "hired")?.count || 0) * 100) / funnel.total)
    : 0;

  return (
    <Box p={3}>
      <PageHeader title="Recruitment Analytics" subtitle="Funnel conversion, time-to-hire, interviewer load" icon={<InsightsIcon />} />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<PeopleAltIcon />} label="Total candidates" value={funnel.total} color="primary.main" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<TimelineIcon />} label="Conversion rate" value={`${conversionRate}%`} color="success.main" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<AccessTimeIcon />} label="Avg time-to-hire" value={`${tth.averageDays} days`} color="warning.main" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<PeopleAltIcon />} label="Hired" value={tth.totalHired} color="info.main" />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Funnel</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
                Candidate volume at each pipeline stage
              </Typography>
              <Stack spacing={1.5}>
                {funnel.byStage.map((s) => {
                  const pct = funnel.total ? (s.count * 100) / funnel.total : 0;
                  return (
                    <Box key={s.stage}>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" sx={{ textTransform: "capitalize" }}>{s.stage}</Typography>
                        <Typography variant="body2">
                          <b>{s.count}</b>
                          <Typography component="span" variant="caption" color="text.secondary"> ({Math.round(pct)}%)</Typography>
                        </Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={pct} sx={{ mt: 0.5, height: 8, borderRadius: 4 }} />
                    </Box>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Interviewer load</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
                Interviews per panelist across all active candidates
              </Typography>
              {load.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No interviews scheduled yet.</Typography>
              ) : (
                <Stack spacing={1}>
                  {load.slice(0, 15).map((l) => (
                    <Stack key={l.interviewerId} direction="row" alignItems="center" spacing={2}>
                      <Box sx={{ width: 120, overflow: "hidden" }}>
                        <Typography variant="body2" noWrap>{l.interviewerId}</Typography>
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(100, (l.total / (load[0]?.total || 1)) * 100)}
                          sx={{ height: 10, borderRadius: 5 }}
                        />
                      </Box>
                      <Typography variant="caption" sx={{ minWidth: 80, textAlign: "right" }}>
                        {l.total} total · {l.upcoming} upcoming
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
