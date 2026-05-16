import React, { useMemo } from "react";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

export default function UpcomingHolidaysStrip({ holidays = [], onViewAll, max = 4 }) {
  const upcoming = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return [...holidays]
      .filter((h) => new Date(h.date) >= now)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, max);
  }, [holidays, max]);

  if (upcoming.length === 0) return null;

  return (
    <Box
      sx={{
        mt: 2,
        p: 2,
        borderRadius: 3,
        bgcolor: "rgba(255,255,255,0.08)",
        border: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.25}>
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <EventAvailableOutlinedIcon sx={{ fontSize: 18, opacity: 0.9 }} />
          <Typography sx={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, opacity: 0.9 }}>
            Upcoming holidays
          </Typography>
        </Stack>
        {onViewAll && (
          <Button size="small" endIcon={<ChevronRightIcon />} onClick={onViewAll} sx={{ color: "#fff", fontSize: 11 }}>
            View all
          </Button>
        )}
      </Stack>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {upcoming.map((h) => {
          const d = new Date(h.date);
          const days = Math.ceil((d - new Date()) / 86400000);
          return (
            <Chip
              key={h._id || `${h.name}-${h.date}`}
              label={
                <Box component="span" sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  <Box component="span" sx={{ fontWeight: 800 }}>
                    {d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </Box>
                  <Box component="span">{h.name}</Box>
                  {days <= 14 && (
                    <Box component="span" sx={{ opacity: 0.85, fontSize: 10 }}>
                      {days === 0 ? "· today" : `· in ${days}d`}
                    </Box>
                  )}
                </Box>
              }
              sx={{
                height: "auto",
                py: 0.75,
                bgcolor: "rgba(255,255,255,0.12)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.15)",
                "& .MuiChip-label": { px: 1.25 },
              }}
            />
          );
        })}
      </Stack>
    </Box>
  );
}
