import React, { useEffect, useState } from "react";
import { Avatar, Box, CircularProgress, Stack, Typography, Tooltip, Chip } from "@mui/material";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";

/**
 * Compact org hierarchy widget.
 * Given an employeeId (usually the hiring manager), show:
 *   - Reporting chain up to the top (vertical list of chips)
 *   - Peers at the same level
 *   - Direct reports
 *   - Skip-level reports (summary count)
 */
export default function OrgHierarchy({ employeeId, title = "Team context", compact = false }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!employeeId) { setData(null); return; }
    let cancelled = false;
    (async () => {
      setLoading(true); setError(null);
      try {
        const res = await api.get(endpoints.recruitment.orgHierarchy(employeeId));
        if (!cancelled) setData(res.data?.data || null);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || "Could not load org hierarchy");
      } finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [employeeId]);

  if (!employeeId) return null;

  return (
    <Box>
      {title && (
        <Typography sx={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "text.secondary", mb: 1.5 }}>
          {title}
        </Typography>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" py={2}><CircularProgress size={22} /></Box>
      ) : error ? (
        <Typography variant="body2" color="error">{error}</Typography>
      ) : !data ? (
        <Typography variant="body2" color="text.secondary">No data</Typography>
      ) : (
        <Stack spacing={2}>
          {/* Reporting chain up */}
          {data.chain?.length > 0 && (
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5, fontSize: 10 }}>
                Reports up to
              </Typography>
              <Box sx={{ mt: 0.5, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 0.5 }}>
                {data.chain.map((e, i) => (
                  <React.Fragment key={e.employeeid}>
                    <PersonChip e={e} />
                    {i < data.chain.length - 1 && <Typography sx={{ color: "text.disabled", fontSize: 12 }}>→</Typography>}
                  </React.Fragment>
                ))}
                <Typography sx={{ color: "text.disabled", fontSize: 12 }}>→</Typography>
                <PersonChip e={data.root} highlight />
              </Box>
            </Box>
          )}

          {/* If no chain, still show the focal person */}
          {(!data.chain || data.chain.length === 0) && (
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5, fontSize: 10 }}>
                Hiring manager
              </Typography>
              <Box sx={{ mt: 0.5 }}><PersonChip e={data.root} highlight /></Box>
            </Box>
          )}

          {/* Peers */}
          {data.peers?.length > 0 && !compact && (
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5, fontSize: 10 }}>
                Peers ({data.peers.length})
              </Typography>
              <Box sx={{ mt: 0.5, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                {data.peers.slice(0, 8).map((e) => <PersonChip key={e.employeeid} e={e} />)}
                {data.peers.length > 8 && <Chip size="small" label={`+${data.peers.length - 8}`} sx={{ height: 26 }} />}
              </Box>
            </Box>
          )}

          {/* Direct reports */}
          {data.reports?.length > 0 && (
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 0.5, fontSize: 10 }}>
                Team members ({data.reports.length})
              </Typography>
              <Box sx={{ mt: 0.5, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                {data.reports.slice(0, compact ? 6 : 15).map((e) => <PersonChip key={e.employeeid} e={e} />)}
                {data.reports.length > (compact ? 6 : 15) && (
                  <Chip size="small" label={`+${data.reports.length - (compact ? 6 : 15)}`} sx={{ height: 26 }} />
                )}
              </Box>
            </Box>
          )}

          {/* Skip-level reports summary */}
          {!compact && data.skipLevelReports?.length > 0 && (
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              · {data.skipLevelReports.length} additional employees report into the team
            </Typography>
          )}
        </Stack>
      )}
    </Box>
  );
}

function PersonChip({ e, highlight }) {
  if (!e) return null;
  return (
    <Tooltip title={`${e.name} — ${e.designation || e.role || ""}`}>
      <Chip
        avatar={<Avatar src={e.profilePicture} sx={{ bgcolor: highlight ? "primary.main" : "grey.300" }}>{e.name?.[0]}</Avatar>}
        label={e.name}
        size="small"
        sx={{
          height: 28,
          fontWeight: highlight ? 700 : 500,
          bgcolor: highlight ? "#F4EDFA" : "background.paper",
          border: "1px solid",
          borderColor: highlight ? "primary.main" : "divider",
        }}
      />
    </Tooltip>
  );
}
