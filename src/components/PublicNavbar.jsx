import React from "react";
import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

const PublicNavbar = () => {
  const navigate = useNavigate();

  return (
    <AppBar position="static" sx={{ backgroundColor: "#2b6cb0" }}>
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h6" component="div">
          InfyHR
        </Typography>
        <Button
          color="inherit"
          onClick={() => navigate("/login")}
          sx={{ fontWeight: 600, textTransform: "none" }}
        >
          Login
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default PublicNavbar;
