import React, { useState } from "react";
import Sidebar from "../Sidebar/Sidebar";
import TopNavbar from "../TopNavbar/TopNavbar";

function AppLayout({ children, globalQuery, setGlobalQuery }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="app-main-content">
        <TopNavbar globalQuery={globalQuery} setGlobalQuery={setGlobalQuery} />
        <div className="app-body">
          {children}
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
