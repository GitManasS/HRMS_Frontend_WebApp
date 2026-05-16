import React, { useEffect, useState } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";

// Image icons
import FullscreenIcon from "../Assets/fullscreen.png";
import ExitFullscreenIcon from "../Assets/exit_fullscreen.png";
import Home from "../Assets/home.png";
import ChatIcon from "../Assets/chat.png";
import CalendarIcon from "../Assets/calendar.png";
import UserIcon from "../Assets/user.png";

const AuthNavbar = ({ onHamburgerClick }) => {
  const [employeeName, setEmployeeName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [userCardAnchorEl, setUserCardAnchorEl] = useState(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        setEmployeeName(decodedToken.employee?.name || "");
        setEmployeeId(decodedToken.employee?.employeeid || "");
      } catch (error) {
        console.error("Token decoding failed", error);
      }
    }
  }, [token]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleLogoutClick = () => {
    sessionStorage.clear();
    setEmployeeName("");
    setEmployeeId("");
    navigate("/");
  };

  const handleUserIconClick = (event) => {
    setUserCardAnchorEl(event.currentTarget);
  };

  const handleUserCardClose = () => {
    setUserCardAnchorEl(null);
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: "#ffffff",
        color: "#1E40AF",
        boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
        paddingY: 0.25,
        zIndex: 1100,
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          px: { xs: 1, sm: 2 },
          minHeight: { xs: 40, sm: 48, md: 52 },
        }}
      >
        {/* Left: Hamburger or Logo */}
        <Box sx={{ display: "flex", alignItems: "center" }}>
          {isMobile ? (
            <IconButton onClick={onHamburgerClick} sx={{ color: "#1E40AF", ml: 1 }}>
              <MenuIcon sx={{ fontSize: 26 }} />
            </IconButton>
          ) : (
            <Box sx={{ fontSize: "1.4rem", fontWeight: 700 }}>
              Infy<span style={{ color: "#1E40AF" }}>HR</span>
            </Box>
          )}
        </Box>

        {/* Center: Search bar + fullscreen + home */}
        {!isMobile && employeeId && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2.5,
              marginX: "auto",
              width: "100%",
              maxWidth: 520,
            }}
          >
            <img
              src={Home}
              alt="Home"
              onClick={() => navigate("/EmployeeDashboard")}
              style={{ width: 20, height: 20, cursor: "pointer" }}
            />
            <Box
              sx={{
                backgroundColor: "#fff",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                px: 1.5,
                py: 0.3,
                width: "100%",
                maxWidth: 440,
                border: "1px solid #ccc",
              }}
            >
              <SearchIcon sx={{ fontSize: 20, color: "#999", mr: 1 }} />
              <input
                type="text"
                placeholder="Search employees, departments..."
                style={{
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: "0.85rem",
                  color: "#1E293B",
                  width: "100%",
                }}
              />
            </Box>
            <img
              src={isFullscreen ? ExitFullscreenIcon : FullscreenIcon}
              alt="Fullscreen"
              onClick={toggleFullscreen}
              style={{ width: 20, height: 20, cursor: "pointer" }}
            />
          </Box>
        )}

        {/* Right: Icons + avatar + logout */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {employeeId && (
            <>
              <img
                src={ChatIcon}
                alt="Chat"
                onClick={() => navigate("/chatboard")}
                style={{ width: 20, height: 20, cursor: "pointer", marginRight: 10 }}
              />
              <img
                src={CalendarIcon}
                alt="Calendar"
                onClick={() => navigate("/CalendarView")}
                style={{ width: 20, height: 20, cursor: "pointer", marginRight: 10 }}
              />

              <Avatar
                alt="User"
                src={UserIcon}
                onClick={handleUserIconClick}
                sx={{
                  width: 28,
                  height: 28,
                  cursor: "pointer",
                  bgcolor: "grey.50",
                  "&:hover": { bgcolor: "#e0e0e0" },
                }}
              />

              {/* User Dropdown Menu */}
              <Menu
                anchorEl={userCardAnchorEl}
                open={Boolean(userCardAnchorEl)}
                onClose={handleUserCardClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                PaperProps={{
                  elevation: 3,
                  sx: {
                    borderRadius: 2,
                    mt: 1,
                    minWidth: 230,
                    px: 2,
                    py: 1.5,
                    backgroundColor: "#ffffff",
                  },
                }}
              >
                <Typography fontWeight={600} fontSize="0.95rem" sx={{ mb: 0.5 }}>
                  {employeeName || "User"}
                </Typography>
                <Typography fontSize="0.8rem" color="text.secondary" sx={{ mb: 1 }}>
                  {employeeId}@company.com
                </Typography>
                <Box
                  sx={{
                    fontSize: "0.65rem",
                    backgroundColor: "#EDF2F7",
                    color: "#2D3748",
                    px: 1.2,
                    py: 0.3,
                    borderRadius: "8px",
                    fontWeight: 600,
                    mb: 1.5,
                    display: "inline-block",
                  }}
                >
                  ADMIN
                </Box>

                <Divider sx={{ my: 1 }} />

                <MenuItem
                  onClick={() => {
                    handleUserCardClose();
                    navigate("/ResetPassword");
                  }}
                  sx={{ fontSize: "0.85rem", gap: 1 }}
                >
                  <SettingsIcon fontSize="small" />
                  Settings
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    handleLogoutClick();
                    handleUserCardClose();
                  }}
                  sx={{ fontSize: "0.85rem", gap: 1, color: "red" }}
                >
                  <LogoutIcon fontSize="small" />
                  Logout
                </MenuItem>
              </Menu>
            </>
          )}

          {/* Logout button (if not using menu) */}
          {token && (
            <button
              onClick={handleLogoutClick}
              style={{
                backgroundColor: "#1E40AF",
                color: "#fff",
                fontWeight: 600,
                padding: "6px 16px",
                fontSize: "0.8rem",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer",
              }}
              onMouseOver={(e) => (e.target.style.backgroundColor = "#163580")}
              onMouseOut={(e) => (e.target.style.backgroundColor = "#1E40AF")}
            >
              Logout
            </button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default AuthNavbar;
