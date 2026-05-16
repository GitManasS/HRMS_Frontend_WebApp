import React, { useEffect, useMemo, useState } from "react";
import { Avatar, Box, Card, CardContent, MenuItem, Stack, TextField, Tooltip, Typography } from "@mui/material";
import GridViewIcon from "@mui/icons-material/GridView";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState } from "../ui";

const BOX_LABELS = {
  high_high: "Stars",
  high_medium: "High Performers",
  high_low: "Solid Performers",
  medium_high: "High Potentials",
  medium_medium: "Core Players",
  medium_low: "Average Contributors",
  low_high: "Inconsistent Performers",
  low_medium: "Dilemmas",
  low_low: "Low Performers",
};

const BOX_COLORS = {
  high_high: "#10B981", high_medium: "#14B8A6", high_low: "#8B5CF6",
  medium_high: "#3B82F6", medium_medium: "#F59E0B", medium_low: "#F97316",
  low_high: "#EF4444", low_medium: "#F87171", low_low: "#DC2626",
};

export default function NineBoxGrid() {
  const [cycles, setCycles] = useState([]);
  const [cycleId, setCycleId] = useState("");
  const [grid, setGrid] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/performance/cycles");
        setCycles(res.data.data || []);
        if (res.data.data?.[0]) setCycleId(res.data.data[0]._id);
      } catch (err) { toast.error(extractErrorMessage(err)); }
    })();
  }, []);

  useEffect(() => {
    if (!cycleId) return;
    (async () => {
      try {
        const res = await api.get(`/api/performance/nine-box?cycleId=${cycleId}`);
        setGrid(res.data.data);
      } catch (err) { toast.error(extractErrorMessage(err)); }
    })();
  }, [cycleId]);

  const cells = useMemo(() => {
    if (!grid) return [];
    const order = [
      ["high_low", "high_medium", "high_high"],
      ["medium_low", "medium_medium", "medium_high"],
      ["low_low", "low_medium", "low_high"],
    ];
    return order.map((row) => row.map((key) => ({ key, employees: grid[key] || [] })));
  }, [grid]);

  return (
    <Box p={3}>
      <PageHeader title="9-Box Talent Grid" subtitle="Performance vs Potential mapping for talent review"
        icon={<GridViewIcon />}
        actions={[
          <TextField key="cycle" select size="small" label="Cycle" value={cycleId} onChange={(e) => setCycleId(e.target.value)} sx={{ minWidth: 200 }}>
            {cycles.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
          </TextField>,
        ]} />

      {!grid ? <EmptyState title="Select a review cycle to see the grid" /> : (
        <>
          <Box sx={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 1 }}>
            <Box></Box>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", textAlign: "center", fontWeight: 600, color: "text.secondary" }}>
              <Box>Low Potential</Box><Box>Medium Potential</Box><Box>High Potential</Box>
            </Box>
            {["High", "Medium", "Low"].map((perf, rowIdx) => (
              <React.Fragment key={perf}>
                <Box sx={{ writingMode: "vertical-rl", transform: "rotate(180deg)", textAlign: "center", fontWeight: 600, color: "text.secondary", display: "flex", alignItems: "center" }}>
                  {perf} Perf
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 1 }}>
                  {cells[rowIdx].map(({ key, employees }) => (
                    <Card key={key} sx={{ minHeight: 180, borderTop: 4, borderColor: BOX_COLORS[key], bgcolor: "background.default" }}>
                      <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                        <Typography variant="caption" fontWeight={600} color="text.secondary">{BOX_LABELS[key]}</Typography>
                        <Typography variant="h6">{employees.length}</Typography>
                        <Stack direction="row" spacing={-0.5} mt={1} flexWrap="wrap">
                          {employees.slice(0, 8).map((e, i) => (
                            <Tooltip key={i} title={`${e.employee?.name || "Unknown"}${e.rating ? ` • Rating: ${e.rating}` : ""}`}>
                              <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: BOX_COLORS[key], border: "2px solid white" }}>
                                {(e.employee?.name || "?").slice(0, 1)}
                              </Avatar>
                            </Tooltip>
                          ))}
                          {employees.length > 8 && <Avatar sx={{ width: 28, height: 28, fontSize: 10, bgcolor: "grey.300" }}>+{employees.length - 8}</Avatar>}
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              </React.Fragment>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
