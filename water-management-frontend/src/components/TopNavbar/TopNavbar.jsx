import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaSearch,
  FaBell,
  FaMoon,
  FaSun,
  FaWater,
  FaUser,
  FaCog,
  FaSignOutAlt,
  FaChevronDown,
  FaBuilding,
  FaCalendarAlt,
  FaUserShield
} from "react-icons/fa";
import { useAuth, getUserRole } from "../../services/AuthContext";
import { useTheme } from "../../services/ThemeContext";
import { notificationAPI, authAPI, apartmentAPI } from "../../services/api";
import NotificationDrawer from "../Common/NotificationDrawer";
import "./TopNavbar.css";

import Breadcrumbs from "../Common/Breadcrumbs";

function TopNavbar({ globalQuery, setGlobalQuery }) {
  const { user, updateUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const userRole = getUserRole(user);

  const [unreadCount, setUnreadCount] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [communityDropdownOpen, setCommunityDropdownOpen] = useState(false);
  const [apartments, setApartments] = useState([]);

  const [selectedCommunity, setSelectedCommunity] = useState("Water Management");

  useEffect(() => {
    if (user?.id) {
      notificationAPI.getUnreadCount(user.id)
        .then(count => setUnreadCount(count))
        .catch(() => setUnreadCount(0));
    }
  }, [user?.id]);

  useEffect(() => {
    apartmentAPI.getAll()
      .then(res => {
        const apts = Array.isArray(res) ? res : (res?.data || res?.content || []);
        setApartments(apts);
      })
      .catch(() => setApartments([]));
  }, []);

  useEffect(() => {
    if (userRole === "SUPER_ADMIN") {
      setSelectedCommunity("Platform Overview");
      return;
    }

    const uComm = user?.communityName;
    if (uComm && uComm.trim() !== "" && uComm !== "Apartment Community" && uComm !== "A1") {
      setSelectedCommunity(uComm);
    } else if (apartments.length > 0) {
      const realComm = apartments[0].communityName || apartments[0].name;
      if (realComm && realComm !== "A1") {
        setSelectedCommunity(realComm);
      }
    } else {
      setSelectedCommunity(userRole === "COMMUNITY_ADMIN" ? "Community Admin" : "Community Portal");
    }
  }, [user?.communityName, apartments, userRole]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const currentDateFormatted = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <>
      <header className="topbar-container">
        <div className="topbar-content">
          {/* Top Header Left: Breadcrumbs & Boxed Scope/Meta Info */}
          <div className="topbar-left">
            <Breadcrumbs />
            <div className="header-boxes-row">
              {userRole === "SUPER_ADMIN" ? (
                <>
                  <div className="community-selector-wrapper" style={{ position: "relative" }}>
                    <button
                      className="header-box-pill primary"
                      onClick={() => setCommunityDropdownOpen(!communityDropdownOpen)}
                      title="Scope Information"
                    >
                      <FaUserShield /> <span>{selectedCommunity}</span>
                      {apartments.length > 1 && <FaChevronDown className="arrow-sm" style={{ marginLeft: "0.2rem", fontSize: "0.75rem" }} />}
                    </button>

                    {communityDropdownOpen && apartments.length > 0 && (
                      <div className="dropdown-menu community-menu" style={{ left: 0, top: "calc(100% + 6px)" }}>
                        <div className="dropdown-header" style={{ padding: "0.5rem 1rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Filter Community Scope</div>
                        {apartments.map((apt) => (
                          <button
                            key={apt.id}
                            className={`dropdown-item ${apt.name === selectedCommunity ? "active" : ""}`}
                            onClick={() => {
                              setSelectedCommunity(apt.name);
                              setCommunityDropdownOpen(false);
                            }}
                          >
                            <FaBuilding /> {apt.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="header-box-pill muted">
                    {user?.email || "superadmin@platform.com"}
                  </span>
                  <span className="header-box-pill muted">
                    <FaCalendarAlt /> {currentDateFormatted}
                  </span>
                </>
              ) : userRole === "COMMUNITY_ADMIN" ? (
                <>
                  <span className="header-box-pill primary">
                    <FaBuilding /> Community: {selectedCommunity}
                  </span>
                  <span className="header-box-pill accent">
                    <FaUserShield /> Community Admin
                  </span>
                  <span className="header-box-pill muted">
                    <FaCalendarAlt /> {currentDateFormatted}
                  </span>
                </>
              ) : (
                <>
                  <span className="header-box-pill primary">
                    <FaBuilding /> Community: {selectedCommunity}
                  </span>
                  <span className="header-box-pill accent">
                    <FaWater /> Resident Portal
                  </span>
                  <span className="header-box-pill muted">
                    <FaCalendarAlt /> {currentDateFormatted}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Global Search Bar */}
          <div className="global-search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              className="global-search-input"
              placeholder="Search residences, residents, meters, invoices..."
              value={globalQuery || ""}
              onChange={(e) => setGlobalQuery && setGlobalQuery(e.target.value)}
            />
          </div>

          {/* Action Tools */}
          <div className="topbar-right">
            {/* Theme Selector */}
            <div className="dropdown-wrapper">
              <button
                className="topbar-icon-btn"
                onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
                title="Change Theme"
              >
                {theme === "dark" ? <FaMoon /> : theme === "ocean" ? <FaWater /> : <FaSun />}
              </button>

              {themeDropdownOpen && (
                <div className="dropdown-menu theme-menu">
                  <button className={`dropdown-item ${theme === "dark" ? "active" : ""}`} onClick={() => { setTheme("dark"); setThemeDropdownOpen(false); }}>
                    <FaMoon /> Dark Mode
                  </button>
                  <button className={`dropdown-item ${theme === "light" ? "active" : ""}`} onClick={() => { setTheme("light"); setThemeDropdownOpen(false); }}>
                    <FaSun /> Light Enterprise
                  </button>
                  <button className={`dropdown-item ${theme === "ocean" ? "active" : ""}`} onClick={() => { setTheme("ocean"); setThemeDropdownOpen(false); }}>
                    <FaWater /> Deep Ocean
                  </button>
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <button
              className="topbar-icon-btn notif-bell-btn"
              onClick={() => setDrawerOpen(true)}
              title="Notifications"
            >
              <FaBell />
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>

            {/* User Profile Dropdown */}
            <div className="dropdown-wrapper">
              <button
                className="profile-dropdown-btn"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              >
                <div className="user-avatar-sm">
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="user-name-text">
                  {user?.fullName || user?.name || (userRole === "SUPER_ADMIN" ? "Super Admin" : userRole === "COMMUNITY_ADMIN" ? "Community Admin" : "Resident User")}
                </span>
                <FaChevronDown className="arrow-down" />
              </button>

              {profileDropdownOpen && (
                <div className="dropdown-menu profile-menu">
                  <Link to="/profile" className="dropdown-item" onClick={() => setProfileDropdownOpen(false)}>
                    <FaUser /> Profile
                  </Link>
                  <Link to="/settings" className="dropdown-item" onClick={() => setProfileDropdownOpen(false)}>
                    <FaCog /> Settings
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item logout-item" onClick={handleLogout}>
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Notification Drawer Slide-Over */}
      <NotificationDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        userId={user?.id}
        onUpdateUnread={(count) => setUnreadCount(count)}
      />
    </>
  );
}

export default TopNavbar;
