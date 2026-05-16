import React, { useEffect, useMemo, useState } from "react";
import { Avatar, Box, Button, Chip, Stack, Typography } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { DataTable, PageHeader, StatusChip, Money } from "../ui";
import { useAuth } from "../../context/AuthContext";

export default function EmployeeListNew() {
  const { hasRole } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.employees.list);
      setRows(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (err) { toast.error(extractErrorMessage(err)); setRows([]); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const departments = useMemo(() => [...new Set(rows.map((r) => r.department).filter(Boolean))], [rows]);
  const roles = useMemo(() => [...new Set(rows.map((r) => r.role).filter(Boolean))], [rows]);

  const columns = [
    {
      field: "name", label: "Employee",
      render: (r) => (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar src={r.profilePicture} sx={{ width: 36, height: 36, bgcolor: "primary.main", fontSize: 14 }}>
            {(r.name || "U").slice(0, 1).toUpperCase()}
          </Avatar>
          <Box>
            <Typography fontWeight={500}>{r.name}</Typography>
            <Typography variant="caption" color="text.secondary">{r.employeeid}</Typography>
          </Box>
        </Stack>
      ),
      searchValue: (r) => `${r.name} ${r.employeeid} ${r.email}`,
    },
    { field: "email", label: "Email" },
    { field: "department", label: "Department", render: (r) => r.department || "—" },
    { field: "designation", label: "Designation", render: (r) => r.designation || "—" },
    { field: "role", label: "Role", render: (r) => <Chip size="small" label={r.role} /> },
    { field: "manager", label: "Manager", render: (r) => r.manager || "—" },
    { field: "jobLocation", label: "Location", render: (r) => r.jobLocation || "—" },
    { field: "workMode", label: "Mode", render: (r) => r.workMode || "—" },
    { field: "employmentStatus", label: "Status", render: (r) => <StatusChip status={r.employmentStatus || "active"} /> },
    { field: "offeredSalary", label: "CTC", align: "right", render: (r) => <Money amount={r.offeredSalary} digits={0} compact /> },
    { field: "dateOfJoining", label: "DOJ", render: (r) => r.dateOfJoining ? new Date(r.dateOfJoining).toLocaleDateString() : "—" },
  ];

  return (
    <Box p={3}>
      <PageHeader
        title="Employees"
        subtitle={`${rows.length} employees`}
        icon={<PeopleIcon />}
        actions={hasRole("admin", "hr") ? [
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => nav("/create-employee")}>Add Employee</Button>,
        ] : undefined}
      />

      <DataTable
        rows={rows}
        columns={columns}
        loading={loading}
        onRowClick={(r) => nav(`/EmployeeDetail?id=${r._id}`)}
        filters={[
          { key: "dept", label: "Department", field: "department", options: departments.map((d) => ({ value: d, label: d })) },
          { key: "role", label: "Role", field: "role", options: roles.map((d) => ({ value: d, label: d })) },
          { key: "status", label: "Status", field: "employmentStatus", options: ["active", "on_notice", "resigned", "terminated"].map((s) => ({ value: s, label: s })) },
        ]}
        emptyTitle="No employees found"
        exportFilename="employees.csv"
        defaultSort={{ field: "name", direction: "asc" }}
        defaultPageSize={25}
      />
    </Box>
  );
}
