import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { useAuth } from "../../context/AuthContext";

function Field({ label, value }) {
  return (
    <Box sx={{ py: 0.75 }}>
      <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, fontSize: 10 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: 14, fontWeight: 500, wordBreak: "break-word" }}>{value || "—"}</Typography>
    </Box>
  );
}

export default function EmployeeProfileModal({ open, employeeId, onClose }) {
  const navigate = useNavigate();
  const { hasRole, user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isSelf = employeeId && user?.employeeid === employeeId;
  const canSeeSensitive = isSelf || hasRole("admin", "hr");
  const canOpenFull = hasRole("admin", "hr", "manager");

  useEffect(() => {
    if (!open || !employeeId) {
      setEmployee(null);
      setError(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/api/employees/${employeeId}`);
        if (!cancelled) setEmployee(res.data);
      } catch (err) {
        if (!cancelled) setError(extractErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [open, employeeId]);

  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle sx={{ pr: 6, pb: 1 }}>
        Employee profile
        <IconButton onClick={onClose} sx={{ position: "absolute", right: 12, top: 12 }} aria-label="Close">
          <CloseOutlinedIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {loading && (
          <Box py={6} display="flex" justifyContent="center">
            <CircularProgress />
          </Box>
        )}
        {!loading && error && (
          <Typography color="error" textAlign="center" py={4}>{error}</Typography>
        )}
        {!loading && employee && (
          <>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2.5}
              alignItems={{ xs: "flex-start", sm: "center" }}
              sx={{
                mb: 3,
                p: 2.5,
                borderRadius: 3,
                background: "linear-gradient(135deg, #6C50BF 0%, #8568D4 55%, #A684E8 100%)",
                color: "#fff",
              }}
            >
              <Avatar
                src={employee.profilePicture}
                sx={{ width: 72, height: 72, fontSize: 28, fontWeight: 700, border: "3px solid rgba(255,255,255,0.35)" }}
              >
                {(employee.name || "U").slice(0, 1).toUpperCase()}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 20, fontWeight: 800 }}>{employee.name}</Typography>
                <Typography sx={{ fontSize: 13, opacity: 0.9, mb: 1 }}>
                  {employee.designation || employee.role}
                  {employee.department ? ` · ${employee.department}` : ""}
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip label={employee.employeeid} size="small" sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 600 }} />
                  <Chip label={employee.role} size="small" sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", textTransform: "capitalize" }} />
                  {employee.employmentStatus && (
                    <Chip label={employee.employmentStatus} size="small" sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "#fff" }} />
                  )}
                </Stack>
              </Box>
            </Stack>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Contact</Typography>
                <Field label="Email" value={employee.email} />
                <Field label="Phone" value={employee.contactNumber} />
                <Field label="Work mode" value={employee.workMode} />
                <Field label="Location" value={employee.jobLocation} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Employment</Typography>
                <Field
                  label="Reporting manager"
                  value={employee.managerName ? `${employee.managerName} (${employee.manager})` : employee.manager}
                />
                <Field label="Date of joining" value={fmtDate(employee.dateOfJoining)} />
                <Field label="Department" value={employee.department} />
                <Field label="Designation" value={employee.designation} />
              </Grid>
              {canSeeSensitive && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>Compensation</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={4}>
                      <Field
                        label="Annual CTC"
                        value={employee.offeredSalary ? `₹${Number(employee.offeredSalary).toLocaleString("en-IN")}` : null}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <Field
                        label="TDS (monthly)"
                        value={employee.TDSAmount ? `₹${Number(employee.TDSAmount).toLocaleString("en-IN")}` : null}
                      />
                    </Grid>
                  </Grid>
                </Grid>
              )}
            </Grid>

          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Close</Button>
        {canOpenFull && employee?.employeeid && !isSelf && (
          <Button
            variant="contained"
            onClick={() => {
              onClose();
              navigate(`/EmployeeDetail?id=${employee._id}`);
            }}
          >
            Open full record
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
