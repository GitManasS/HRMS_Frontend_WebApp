import React, { useEffect, useState } from "react";
import { Box, Tab, Tabs } from "@mui/material";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { PageHeader } from "../ui";
import UserProfileNew from "../Employee/UserProfileNew";
import OrgChart from "../SelfService/OrgChart";

export default function ProfileHub() {
  const { hasRole } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const showOrg = hasRole("admin", "hr", "manager");
  const orgTab = searchParams.get("tab") === "org";
  const [tab, setTab] = useState(showOrg && orgTab ? 1 : 0);

  useEffect(() => {
    if (showOrg && orgTab) setTab(1);
    else if (!orgTab) setTab(0);
  }, [orgTab, showOrg]);

  const handleTabChange = (_, v) => {
    setTab(v);
    if (v === 1) setSearchParams({ tab: "org" }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  return (
    <Box p={3}>
      <PageHeader
        title="Profile"
        subtitle={showOrg ? "Your details and organization hierarchy" : "Your personal and work information"}
        icon={<PersonOutlineOutlinedIcon />}
      />

      {showOrg && (
        <Tabs
          value={tab}
          onChange={handleTabChange}
          sx={{ mb: 3, borderBottom: 1, borderColor: "divider" }}
        >
          <Tab icon={<PersonOutlineOutlinedIcon />} iconPosition="start" label="My profile" />
          <Tab icon={<AccountTreeOutlinedIcon />} iconPosition="start" label="Organization" />
        </Tabs>
      )}

      {tab === 0 && <UserProfileNew embedded />}
      {showOrg && tab === 1 && <OrgChart embedded />}
    </Box>
  );
}
