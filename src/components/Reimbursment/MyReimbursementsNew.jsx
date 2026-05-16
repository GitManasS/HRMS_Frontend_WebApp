import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Button, Chip, CircularProgress, Collapse, Grid, IconButton, Stack, Table, TableBody,
  TableCell, TableHead, TableRow, Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import AddIcon from "@mui/icons-material/Add";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import HourglassEmptyOutlinedIcon from "@mui/icons-material/HourglassEmptyOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import api from "../../api/client";
import { PageHeader, SectionCard, StatCard, StatusChip, EmptyState } from "../ui";
import { extractErrorMessage } from "../../utils/errorMessage";

const money = (n) => `₹${(parseFloat(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function MyReimbursementsNew() {
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/reimbursement/logineduser/get-reimbursement-detail");
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setRows([]);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    let pending = 0, approved = 0, rejected = 0, paid = 0, totalPending = 0, totalPaid = 0;
    rows.forEach((r) => {
      (r.expenses || []).forEach((e) => {
        const amt = parseFloat(e.total) || 0;
        const st = (e.status || "pending").toLowerCase();
        if (st === "approved") { approved += 1; totalPending += amt; }
        else if (st === "rejected") rejected += 1;
        else if (st === "paid") { paid += 1; totalPaid += amt; }
        else { pending += 1; totalPending += amt; }
      });
    });
    return { pending, approved, rejected, paid, totalPending, totalPaid };
  }, [rows]);

  return (
    <Box p={3}>
      <PageHeader
        title="My Reimbursements"
        subtitle="Track expense claims and approvals"
        icon={<ReceiptLongOutlinedIcon />}
        actions={[
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => nav("/submit-reimbursement")}>
            New Request
          </Button>,
        ]}
      />

      <Grid container spacing={2} mb={3}>
        <Grid item xs={6} md={3}>
          <StatCard label="Pending" value={stats.pending} hint={money(stats.totalPending)} icon={<HourglassEmptyOutlinedIcon />} accent="#F9BC06" />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard label="Approved" value={stats.approved} hint="Awaiting payment" icon={<CheckCircleOutlineIcon />} accent="#39C645" />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard label="Paid" value={stats.paid} hint={money(stats.totalPaid)} icon={<PaidOutlinedIcon />} accent="#6C50BF" />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard label="Rejected" value={stats.rejected} hint="Need to resubmit" icon={<CancelOutlinedIcon />} accent="#FF6B6B" />
        </Grid>
      </Grid>

      <SectionCard title="Claims" subtitle={`${rows.length} requests`}>
        {loading ? (
          <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<ReceiptLongOutlinedIcon />}
            title="No reimbursements yet"
            subtitle="Submit your first expense claim to get started."
            action={<Button variant="contained" startIcon={<AddIcon />} onClick={() => nav("/submit-reimbursement")}>New Request</Button>}
          />
        ) : (
          <Stack spacing={2}>
            {rows.map((r, idx) => {
              const isOpen = !!expanded[r._id];
              const totalAmt = (r.expenses || []).reduce((s, e) => s + (parseFloat(e.total) || 0), 0);
              return (
                <Box key={r._id} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, overflow: "hidden", transition: "border-color 0.2s", "&:hover": { borderColor: "primary.main" } }}>
                  <Stack
                    direction="row" alignItems="center" spacing={2}
                    onClick={() => setExpanded((e) => ({ ...e, [r._id]: !e[r._id] }))}
                    sx={{ p: 2, cursor: "pointer", "&:hover": { bgcolor: "action.hover" } }}
                  >
                    <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: "#F4EDFA", color: "primary.main", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <ReceiptLongOutlinedIcon />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                        {r.purpose || r.clientName || `Claim #${idx + 1}`}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                        {r.fromDate && r.toDate
                          ? `${new Date(r.fromDate).toLocaleDateString("en-IN")} — ${new Date(r.toDate).toLocaleDateString("en-IN")}`
                          : "Date range not specified"}
                        {" "} • {r.expenses?.length || 0} item(s)
                      </Typography>
                    </Box>
                    <Typography sx={{ fontSize: 16, fontWeight: 800, color: "primary.main" }}>{money(totalAmt)}</Typography>
                    <IconButton size="small">{isOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}</IconButton>
                  </Stack>
                  <Collapse in={isOpen} timeout="auto" unmountOnExit>
                    <Box sx={{ borderTop: "1px solid", borderColor: "divider", bgcolor: "background.default", p: 2 }}>
                      <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap mb={2}>
                        {[
                          { label: "Employee", value: r.employeeName },
                          { label: "Manager", value: r.managerName },
                          { label: "Department", value: r.department },
                          { label: "Location", value: r.location },
                        ].filter((x) => x.value).map((m) => (
                          <Box key={m.label}>
                            <Typography sx={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, color: "text.secondary" }}>
                              {m.label}
                            </Typography>
                            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{m.value}</Typography>
                          </Box>
                        ))}
                      </Stack>
                      <Box sx={{ overflowX: "auto" }}>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Date</TableCell>
                              <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Description</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Amount</TableCell>
                              <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Status</TableCell>
                              <TableCell sx={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>Receipts</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {(r.expenses || []).map((exp) => (
                              <TableRow key={exp._id}>
                                <TableCell sx={{ fontSize: 13 }}>{exp.date ? new Date(exp.date).toLocaleDateString("en-IN") : "—"}</TableCell>
                                <TableCell sx={{ fontSize: 13 }}>
                                  {exp.description || "—"}
                                  {exp.note && <Typography sx={{ fontSize: 11, color: "text.secondary", fontStyle: "italic" }}>{exp.note}</Typography>}
                                </TableCell>
                                <TableCell align="right" sx={{ fontSize: 13, fontWeight: 700 }}>{money(exp.total)}</TableCell>
                                <TableCell>
                                  <StatusChip status={exp.status || "pending"} />
                                  {exp.remark && <Typography sx={{ fontSize: 10, color: "text.secondary", mt: 0.5, fontStyle: "italic" }}>{exp.remark}</Typography>}
                                </TableCell>
                                <TableCell>
                                  <Stack spacing={0.5}>
                                    {(exp.files || []).map((f, i) => {
                                      const isPdf = String(f).toLowerCase().endsWith(".pdf");
                                      return (
                                        <Stack key={i} direction="row" spacing={0.5} alignItems="center" component="a" href={f} target="_blank" rel="noopener noreferrer" sx={{ fontSize: 12, textDecoration: "none", color: "primary.main", "&:hover": { textDecoration: "underline" } }}>
                                          {isPdf ? <PictureAsPdfOutlinedIcon fontSize="small" /> : <InsertDriveFileOutlinedIcon fontSize="small" />}
                                          <span>File {i + 1}</span>
                                        </Stack>
                                      );
                                    })}
                                  </Stack>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </Box>
                    </Box>
                  </Collapse>
                </Box>
              );
            })}
          </Stack>
        )}
      </SectionCard>
    </Box>
  );
}
