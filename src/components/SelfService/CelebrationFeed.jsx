import React, { useEffect, useState } from "react";
import { Avatar, Box, Card, CardContent, Chip, Grid, Stack, Typography } from "@mui/material";
import CakeIcon from "@mui/icons-material/Cake";
import CelebrationIcon from "@mui/icons-material/Celebration";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";

export default function CelebrationFeed() {
  const [data, setData] = useState({ birthdays: [], anniversaries: [] });
  useEffect(() => {
    (async () => {
      try {
        const res = await apiGet(endpoints.selfService.calendarEvents);
        setData(res.data || { birthdays: [], anniversaries: [] });
      } catch {}
    })();
  }, []);

  const Section = ({ title, icon, rows, valueKey }) => (
    <Card>
      <CardContent>
        <Stack direction="row" spacing={1} alignItems="center" mb={2}>
          {icon}
          <Typography variant="subtitle1" fontWeight={600}>{title}</Typography>
          <Chip size="small" label={rows.length} />
        </Stack>
        {rows.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No upcoming in next 30 days</Typography>
        ) : (
          <Stack spacing={1.5}>
            {rows.slice(0, 5).map((r) => (
              <Stack key={r.employeeid} direction="row" spacing={1.5} alignItems="center">
                <Avatar src={r.profilePicture} sx={{ bgcolor: "primary.main" }}>{(r.name || "").slice(0, 1).toUpperCase()}</Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={500} noWrap>{r.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(r.occursOn).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    {valueKey && r[valueKey] && ` • ${r[valueKey]} year${r[valueKey] > 1 ? "s" : ""}`}
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}><Section title="Upcoming Birthdays" icon={<CakeIcon color="warning" />} rows={data.birthdays || []} /></Grid>
      <Grid item xs={12} sm={6}><Section title="Work Anniversaries" icon={<CelebrationIcon color="success" />} rows={data.anniversaries || []} valueKey="years" /></Grid>
    </Grid>
  );
}
