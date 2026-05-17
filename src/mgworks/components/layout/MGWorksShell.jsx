import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "../../styles/mgworks.css";
import "../../styles/app-shell.css";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import MGWorksAssistant from "./MGWorksAssistant";
import { useMGWorksTheme } from "../../hooks/useMGWorksTheme";

export default function MGWorksShell({ children }) {
  useMGWorksTheme();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNavOpen]);

  return (
    <div className="mg-app">
      {mobileNavOpen ? (
        <button
          type="button"
          className="mg-app-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      ) : null}

      <Sidebar open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="mg-app-col">
        <Topbar onOpenNav={() => setMobileNavOpen(true)} />
        <main className="mg-app-main">{children}</main>
      </div>

      <MGWorksAssistant />
    </div>
  );
}
