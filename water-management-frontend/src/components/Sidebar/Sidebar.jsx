import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaBuilding,
  FaHome,
  FaUsers,
  FaPaperPlane,
  FaTint,
  FaExchangeAlt,
  FaFileContract,
  FaCalculator,
  FaFileInvoiceDollar,
  FaMoneyBillWave,
  FaSlidersH,
  FaTruckLoading,
  FaCloudUploadAlt,
  FaBell,
  FaChartBar,
  FaUserCog,
  FaCog,
  FaSignOutAlt,
  FaChevronLeft,
  FaChevronRight,
  FaUserCheck,
  FaRecycle
} from "react-icons/fa";
import { useAuth, getUserRole } from "../../services/AuthContext";
import "./Sidebar.css";

function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const role = getUserRole(user);
  const searchParams = new URLSearchParams(location.search);
  const activeTab = searchParams.get("tab") || "overview";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getMenuItemsByRole = () => {
    if (role === "SUPER_ADMIN") {
      return [
        {
          title: "Platform Administration",
          items: [
            { path: "/dashboard/super-admin?tab=overview", tab: "overview", label: "Dashboard Overview", icon: <FaTachometerAlt /> },
            { path: "/dashboard/super-admin?tab=communities", tab: "communities", label: "Communities", icon: <FaBuilding /> },
            { path: "/dashboard/super-admin?tab=residents", tab: "residents", label: "All Residents", icon: <FaUsers /> },
            { path: "/dashboard/super-admin?tab=community-approvals", tab: "community-approvals", label: "Community Approvals", icon: <FaUserCheck /> },
            { path: "/dashboard/super-admin?tab=system-reports", tab: "system-reports", label: "System Reports", icon: <FaChartBar /> },
            { path: "/dashboard/super-admin?tab=payments", tab: "payments", label: "Payments", icon: <FaMoneyBillWave /> },
            { path: "/dashboard/super-admin?tab=billing-overview", tab: "billing-overview", label: "Billing Overview", icon: <FaFileContract /> },
            { path: "/dashboard/super-admin?tab=invoices", tab: "invoices", label: "Invoices", icon: <FaFileInvoiceDollar /> },
            { path: "/dashboard/super-admin?tab=notifications", tab: "notifications", label: "Alerts & Complaints", icon: <FaBell /> },
            { path: "/dashboard/super-admin?tab=recycle-bin", tab: "recycle-bin", label: "Recycle Bin / Trash", icon: <FaRecycle /> }
          ]
        },
        {
          title: "Account",
          items: [
            { path: "/dashboard/super-admin?tab=profile", tab: "profile", label: "My Profile", icon: <FaUserCog /> },
            { path: "/dashboard/super-admin?tab=settings", tab: "settings", label: "Settings", icon: <FaCog /> }
          ]
        }
      ];
    }

    if (role === "COMMUNITY_ADMIN") {
      return [
        {
          title: "Main Dashboard",
          items: [
            { tab: "overview", path: "/dashboard/community-admin?tab=overview", label: "Dashboard", icon: <FaTachometerAlt /> }
          ]
        },
        {
          title: "Community Management",
          items: [
            { tab: "residents", path: "/dashboard/community-admin?tab=residents", label: "Approved Residents", icon: <FaUsers /> },
            { tab: "invitations", path: "/dashboard/community-admin?tab=invitations", label: "Resident Invitations", icon: <FaPaperPlane /> },
            { tab: "water-meters", path: "/dashboard/community-admin?tab=water-meters", label: "Water Meters", icon: <FaTint /> },
            { tab: "meter-readings", path: "/dashboard/community-admin?tab=meter-readings", label: "Water Usage", icon: <FaExchangeAlt /> }
          ]
        },
        {
          title: "Procurement Workflow",
          items: [
            { tab: "bulk-purchases", path: "/dashboard/community-admin?tab=bulk-purchases", label: "Bulk Water Purchase", icon: <FaTruckLoading /> },
            { tab: "supplier-bills", path: "/dashboard/community-admin?tab=supplier-bills", label: "Bulk Supplier Bills", icon: <FaFileInvoiceDollar /> }
          ]
        },
        {
          title: "Resident Billing Workflow",
          items: [
            { tab: "billing-cycles", path: "/dashboard/community-admin?tab=billing-cycles", label: "Billing Cycles", icon: <FaFileContract /> },
            { tab: "generate-bills", path: "/dashboard/community-admin?tab=generate-bills", label: "Generate Resident Bills", icon: <FaCalculator /> },
            { tab: "resident-bills", path: "/dashboard/community-admin?tab=resident-bills", label: "Resident Bills", icon: <FaFileInvoiceDollar /> }
          ]
        },
        {
          title: "Financial Transactions",
          items: [
            { tab: "payments", path: "/dashboard/community-admin?tab=payments", label: "Payment Transactions", icon: <FaMoneyBillWave /> }
          ]
        },
        {
          title: "Tariff Configuration",
          items: [
            { tab: "tariff-plans", path: "/dashboard/community-admin?tab=tariff-plans", label: "Tariff Plans & Slabs", icon: <FaSlidersH /> }
          ]
        },
        {
          title: "Monitoring & Communication",
          items: [
            { tab: "reports", path: "/dashboard/community-admin?tab=reports", label: "Reports", icon: <FaChartBar /> },
            { tab: "notifications", path: "/dashboard/community-admin?tab=notifications", label: "Alerts & Complaints", icon: <FaBell /> }
          ]
        },
        {
          title: "Account & System",
          items: [
            { tab: "profile", path: "/dashboard/community-admin?tab=profile", label: "Profile", icon: <FaUserCog /> },
            { tab: "settings", path: "/dashboard/community-admin?tab=settings", label: "Settings", icon: <FaCog /> }
          ]
        }
      ];
    }

    // Resident Scope
    return [
      {
        title: "Resident Portal",
        items: [
          { path: "/dashboard/resident?tab=overview", tab: "overview", label: "Dashboard", icon: <FaHome /> },
          { path: "/dashboard/resident?tab=consumption", tab: "consumption", label: "My Consumption", icon: <FaTint /> },
          { path: "/dashboard/resident?tab=meter", tab: "meter", label: "My Meter", icon: <FaExchangeAlt /> },
          { path: "/dashboard/resident?tab=bills", tab: "bills", label: "My Bills", icon: <FaFileContract /> },
          { path: "/dashboard/resident?tab=invoices", tab: "invoices", label: "My Invoices", icon: <FaFileInvoiceDollar /> },
          { path: "/dashboard/resident?tab=payments", tab: "payments", label: "Payments", icon: <FaMoneyBillWave /> },
          { path: "/dashboard/resident?tab=notifications", tab: "notifications", label: "Alerts & Complaints", icon: <FaBell /> }
        ]
      },
      {
        title: "Account",
        items: [
          { path: "/profile", tab: "profile", label: "Profile", icon: <FaUserCog /> },
          { path: "/settings", tab: "settings", label: "Settings", icon: <FaCog /> }
        ]
      }
    ];
  };

  const sections = getMenuItemsByRole();
  const brandTitle = role === "SUPER_ADMIN" ? "Super Admin" : role === "COMMUNITY_ADMIN" ? "Community Admin" : "Resident";

  return (
    <aside className={`app-sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <Link to="/dashboard" className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <FaTint />
          </div>
          {!collapsed && (
            <div className="sidebar-brand-text">
              <span className="brand-name">WaterFlow</span>
              <span className="brand-role">{brandTitle}</span>
            </div>
          )}
        </Link>
        <button
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </button>
      </div>

      {/* Navigation Menu by Sections */}
      <div className="sidebar-menu-wrapper">
        {sections.map((sec, secIdx) => (
          <div key={secIdx} className="sidebar-section">
            {!collapsed && <div className="sidebar-section-title">{sec.title}</div>}
            <ul className="sidebar-menu">
              {sec.items.map((item, itemIdx) => {
                const isExactPathMatch = location.pathname === item.path;
                const isTabMatch = location.pathname.includes("/dashboard") && activeTab === item.tab;
                const isActive = isExactPathMatch || isTabMatch;
                return (
                  <li key={itemIdx} className={`menu-item ${isActive ? "active" : ""}`}>
                    <Link to={item.path} className="menu-link">
                      <span className="menu-icon">{item.icon}</span>
                      {!collapsed && <span className="menu-label">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {/* Session Logout Option */}
        <div className="sidebar-section">
          {!collapsed && <div className="sidebar-section-title">Session</div>}
          <ul className="sidebar-menu">
            <li className="menu-item logout-item">
              <button className="menu-link logout-btn-link" onClick={handleLogout}>
                <span className="menu-icon"><FaSignOutAlt /></span>
                {!collapsed && <span className="menu-label">Logout</span>}
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Sidebar Footer User Info */}
      <div className="sidebar-footer">
        <div className="user-profile-card">
          <div className="user-avatar-circle">
            {user?.fullName ? user.fullName.charAt(0).toUpperCase() : user?.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          {!collapsed && (
            <div className="user-profile-info">
              <span className="user-full-name">{user?.fullName || user?.name || brandTitle}</span>
              <span className="user-email-text">{user?.email || "user@example.com"}</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
