import React from "react";
import { Box, Breadcrumbs, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";

function toLabel(segment) {
  return segment
    .replace(/-/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

function autoCrumbs(pathname) {
  const parts = pathname.split("/").filter(Boolean);
  return parts.map((p, i) => ({
    label: toLabel(p),
    to: "/" + parts.slice(0, i + 1).join("/"),
  }));
}

export default function PageHeader({ title, subtitle, breadcrumbs, actions, icon, children }) {
  const location = useLocation();
  const crumbs = breadcrumbs || autoCrumbs(location.pathname);

  return (
    <Box sx={{ mb: 3 }}>
      {crumbs.length > 0 && (
        <Breadcrumbs
          separator={<NavigateNextIcon sx={{ fontSize: 14 }} />}
          sx={{ mb: 1.5, "& .MuiBreadcrumbs-ol": { alignItems: "center" } }}
        >
          <Link
            component={RouterLink}
            to="/"
            underline="hover"
            sx={{ fontSize: 12, color: "text.secondary", fontWeight: 500 }}
          >
            Home
          </Link>
          {crumbs.slice(0, -1).map((c) => (
            <Link
              key={c.to}
              component={RouterLink}
              to={c.to}
              underline="hover"
              sx={{ fontSize: 12, color: "text.secondary", fontWeight: 500 }}
            >
              {c.label}
            </Link>
          ))}
          <Typography sx={{ fontSize: 12, color: "primary.main", fontWeight: 600 }}>
            {crumbs[crumbs.length - 1]?.label || title}
          </Typography>
        </Breadcrumbs>
      )}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
      >
        <Stack direction="row" alignItems="center" spacing={2}>
          {icon && (
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                background: "linear-gradient(135deg, #EDE8FA 0%, #F4EDFA 100%)",
                color: "#6C50BF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {React.cloneElement(icon, { sx: { fontSize: 22 } })}
            </Box>
          )}
          <Box>
            {/* Render as <h1> for screen readers (each page should have
                exactly one top-level heading) while keeping the h4-sized
                visual treatment. Fixes axe-core page-has-heading-one and
                heading-order violations. */}
            <Typography component="h1" variant="h4" sx={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.2, color: "text.primary" }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5, fontSize: 13 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
        {actions && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {actions}
          </Stack>
        )}
      </Stack>
      {children}
    </Box>
  );
}
