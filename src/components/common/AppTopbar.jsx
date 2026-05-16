import React, { useState } from "react";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Chip,
  Divider,
  IconButton,
  InputBase,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import FullscreenOutlinedIcon from "@mui/icons-material/FullscreenOutlined";
import FullscreenExitOutlinedIcon from "@mui/icons-material/FullscreenExitOutlined";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useThemeMode } from "../../context/ThemeContext";
import NotificationBell from "./NotificationBell";

export default function AppTopbar({ onMenuClick, leftOffset = 0 }) {
  const { user, logout } = useAuth();
  const { mode, toggle } = useThemeMode();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isDark = mode === "dark";
  const [anchor, setAnchor] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        left: { md: leftOffset },
        width: { md: `calc(100% - ${leftOffset}px)` },
        bgcolor: "background.default",
        borderBottom: "1px solid",
        borderColor: "divider",
        zIndex: (t) => t.zIndex.drawer + 1,
        color: "text.primary",
      }}
    >
      <Toolbar sx={{ minHeight: 64, px: { xs: 2, md: 3 }, gap: 1 }}>
        {/* Menu toggle — always visible so users can open/close the sidebar on any screen size */}
        <Tooltip title="Toggle sidebar" arrow>
          <IconButton edge="start" onClick={onMenuClick} sx={{ color: "text.secondary", mr: 1 }}>
            <MenuIcon />
          </IconButton>
        </Tooltip>

        {/* Search bar */}
        <Box
          sx={{
            flex: 1,
            maxWidth: 520,
            display: "flex",
            alignItems: "center",
            bgcolor: isDark ? "rgba(255,255,255,0.04)" : "#F7F7F8",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            px: 2,
            py: 0.75,
            transition: "all 0.2s",
            "&:focus-within": {
              borderColor: "primary.main",
              boxShadow: "0 0 0 3px rgba(108,80,191,0.15)",
            },
          }}
        >
          <SearchIcon sx={{ fontSize: 18, color: "text.secondary", mr: 1 }} />
          <InputBase
            placeholder="Search employees, leaves, payroll…"
            sx={{ flex: 1, fontSize: 14, color: "text.primary", "& input::placeholder": { color: "text.secondary", opacity: 0.8 } }}
          />
          {!isMobile && (
            <Chip
              label="⌘ K"
              size="small"
              sx={{
                height: 20,
                fontSize: 10,
                fontWeight: 600,
                bgcolor: isDark ? "rgba(255,255,255,0.08)" : "white",
                color: "text.secondary",
                border: "1px solid",
                borderColor: "divider",
                "& .MuiChip-label": { px: 1 },
              }}
            />
          )}
        </Box>

        <Box sx={{ flex: 1 }} />

        {/* Right cluster */}
        <Stack direction="row" spacing={0.5} alignItems="center">
          {!isMobile && (
            <>
              <Tooltip title="Help Center" arrow>
                <IconButton sx={{ color: "text.secondary" }} size="small">
                  <HelpOutlineOutlinedIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"} arrow>
                <IconButton onClick={toggleFullscreen} sx={{ color: "text.secondary" }} size="small">
                  {isFullscreen ? <FullscreenExitOutlinedIcon sx={{ fontSize: 20 }} /> : <FullscreenOutlinedIcon sx={{ fontSize: 20 }} />}
                </IconButton>
              </Tooltip>
            </>
          )}
          <Tooltip title={isDark ? "Light mode" : "Dark mode"} arrow>
            <IconButton onClick={toggle} sx={{ color: "text.secondary" }} size="small">
              {isDark ? <LightModeOutlinedIcon sx={{ fontSize: 20 }} /> : <DarkModeOutlinedIcon sx={{ fontSize: 20 }} />}
            </IconButton>
          </Tooltip>
          <NotificationBell />

          <Divider orientation="vertical" flexItem sx={{ mx: 1, my: 1 }} />

          <Box
            onClick={(e) => setAnchor(e.currentTarget)}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 1,
              py: 0.5,
              borderRadius: 2,
              cursor: "pointer",
              "&:hover": { bgcolor: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)" },
            }}
          >
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              badgeContent={
                <Box sx={{ width: 10, height: 10, bgcolor: "success.main", border: "2px solid", borderColor: "background.default", borderRadius: "50%" }} />
              }
            >
              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  background: "linear-gradient(135deg, #6C50BF 0%, #492ba3 100%)",
                  color: "white",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {(user?.name || "U").slice(0, 1).toUpperCase()}
              </Avatar>
            </Badge>
            {!isMobile && (
              <Box sx={{ minWidth: 0, maxWidth: 160 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.2 }} noWrap>
                  {user?.name}
                </Typography>
                <Typography sx={{ fontSize: 11, color: "text.secondary", textTransform: "capitalize" }} noWrap>
                  {user?.role}
                </Typography>
              </Box>
            )}
          </Box>

          <Menu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={() => setAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            PaperProps={{
              sx: {
                mt: 1,
                minWidth: 240,
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
                boxShadow: isDark ? "0 10px 40px rgba(0,0,0,0.5)" : "0 10px 40px rgba(0,0,0,0.1)",
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{user?.name}</Typography>
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{user?.email}</Typography>
              <Chip
                label={user?.role}
                size="small"
                color="primary"
                sx={{ mt: 1, height: 20, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}
              />
            </Box>
            <Divider />
            <MenuItem onClick={() => { setAnchor(null); navigate("/me"); }} sx={{ py: 1.25 }}>
              <AccountCircleOutlinedIcon sx={{ fontSize: 18, mr: 1.5, color: "text.secondary" }} />
              My Profile
            </MenuItem>
            <MenuItem onClick={() => { setAnchor(null); navigate("/security/2fa"); }} sx={{ py: 1.25 }}>
              <VpnKeyOutlinedIcon sx={{ fontSize: 18, mr: 1.5, color: "text.secondary" }} />
              Security
            </MenuItem>
            <MenuItem onClick={() => { setAnchor(null); navigate("/ResetPassword"); }} sx={{ py: 1.25 }}>
              <SettingsOutlinedIcon sx={{ fontSize: 18, mr: 1.5, color: "text.secondary" }} />
              Change Password
            </MenuItem>
            <Divider />
            <MenuItem onClick={logout} sx={{ py: 1.25, color: "error.main" }}>
              <LogoutOutlinedIcon sx={{ fontSize: 18, mr: 1.5 }} />
              Logout
            </MenuItem>
          </Menu>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
