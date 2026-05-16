import React from "react";
import "../../styles/mgworks.css";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import MGWorksAssistant from "./MGWorksAssistant";
import { useMGWorksTheme } from "../../hooks/useMGWorksTheme";

export default function MGWorksShell({ children }) {
  useMGWorksTheme();

  return (
    <div className="flex min-h-screen bg-mg-bg font-sans text-mg-text">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
      <MGWorksAssistant />
    </div>
  );
}
