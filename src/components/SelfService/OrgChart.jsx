import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { toast } from "react-toastify";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { extractErrorMessage } from "../../utils/errorMessage";
import { PageHeader, EmptyState } from "../ui";
import EmployeeProfileModal from "../Profile/EmployeeProfileModal";

function OrgNode({ node, onView, depth = 0 }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <Box sx={{ display: "inline-flex", flexDirection: "column", alignItems: "center", mx: 1, my: 0.5 }}>
      <Card
        elevation={0}
        sx={{
          minWidth: 210,
          maxWidth: 240,
          border: "1px solid",
          borderColor: "divider",
          borderTop: 3,
          borderTopColor: depth === 0 ? "primary.main" : "secondary.light",
          borderRadius: 2.5,
          transition: "box-shadow 0.2s, transform 0.2s",
          "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
        }}
      >
        <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 }, textAlign: "center" }}>
          <Avatar
            src={node.profilePicture}
            sx={{ mx: "auto", mb: 1, width: 48, height: 48, bgcolor: "primary.main", fontSize: 18 }}
          >
            {(node.name || "").slice(0, 1).toUpperCase()}
          </Avatar>
          <Typography variant="subtitle2" fontWeight={700} noWrap title={node.name}>
            {node.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" noWrap>
            {node.designation || node.role}
          </Typography>
          {node.department && (
            <Typography variant="caption" color="text.secondary" display="block" noWrap>
              {node.department}
            </Typography>
          )}
          <Chip label={node.employeeid} size="small" sx={{ mt: 1, height: 22, fontSize: 11, fontWeight: 600 }} />
          {hasChildren && (
            <Typography variant="caption" color="primary" display="block" mt={0.5}>
              {node.children.length} direct report{node.children.length > 1 ? "s" : ""}
            </Typography>
          )}
          <Stack direction="row" spacing={0.5} justifyContent="center" mt={1.25}>
            <Tooltip title="View profile">
              <IconButton size="small" color="primary" onClick={() => onView(node.employeeid)}>
                <VisibilityOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {hasChildren && (
              <Tooltip title={expanded ? "Collapse team" : "Expand team"}>
                <IconButton size="small" onClick={() => setExpanded((e) => !e)}>
                  {expanded ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </CardContent>
      </Card>
      {hasChildren && expanded && (
        <>
          <Box sx={{ width: 2, height: 24, bgcolor: "divider", mt: 0.5 }} />
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 1,
              pt: 1,
              px: 1,
              borderTop: node.children.length > 1 ? 2 : 0,
              borderColor: "divider",
            }}
          >
            {node.children.map((c) => (
              <OrgNode key={c.employeeid} node={c} onView={onView} depth={depth + 1} />
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}

const SCOPE_LABELS = {
  company: "Full company hierarchy",
  team: "Your team (you and everyone who reports to you)",
  self: "You and your direct reports",
};

export default function OrgChart({ embedded = false }) {
  const [roots, setRoots] = useState([]);
  const [scope, setScope] = useState("self");
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiGet(endpoints.selfService.orgChart);
        setRoots(res.data || []);
        setScope(res.scope || "self");
      } catch (err) {
        toast.error(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const content = (
    <>
      {!embedded && (
        <PageHeader
          title="Organization"
          subtitle={SCOPE_LABELS[scope] || "Reporting hierarchy"}
          icon={<AccountTreeIcon />}
        />
      )}
      {embedded && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {SCOPE_LABELS[scope]}. Click the eye icon on any person to view their profile.
        </Typography>
      )}
      <Box
        sx={{
          overflow: "auto",
          pb: 4,
          px: embedded ? 0 : 0,
          borderRadius: embedded ? 2 : 0,
          bgcolor: embedded ? "action.hover" : "transparent",
          p: embedded ? 2 : 0,
        }}
      >
        {loading ? (
          <Box py={6} display="flex" justifyContent="center">
            <CircularProgress />
          </Box>
        ) : roots.length === 0 ? (
          <EmptyState
            title="No hierarchy data"
            description="Assign reporting managers on employee records to build the org chart."
          />
        ) : (
          <Stack
            direction="row"
            spacing={2}
            sx={{ width: "fit-content", minWidth: "100%", justifyContent: "center", py: 2, flexWrap: "wrap" }}
          >
            {roots.map((r) => (
              <OrgNode key={r.employeeid} node={r} onView={setSelectedId} depth={0} />
            ))}
          </Stack>
        )}
      </Box>
      <EmployeeProfileModal
        open={Boolean(selectedId)}
        employeeId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </>
  );

  if (embedded) return content;

  return <Box p={3}>{content}</Box>;
}
