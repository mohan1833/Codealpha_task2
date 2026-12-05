import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaTint, FaUserCircle, FaSignOutAlt, FaBars, FaTimes, FaTachometerAlt, FaSignInAlt, FaUserPlus } from "react-icons/fa";
import { useAuth } from "../../services/AuthContext";
import { useTheme } from "../../services/ThemeContext";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const getDashboardPath = () => {
    if (!user) return "/login";
    if (user.role === "SUPER_ADMIN") return "/dashboard/super-admin";
    if (user.role === "COMMUNITY_ADMIN") return "/dashboard/community-admin";
    return "/dashboard/resident";
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isPublicPage = ["/", "/login", "/register", "/about", "/contact"].includes(location.pathname);

  // Scroll spy functionality
  useEffect(() => {
    if (!isPublicPage || location.pathname !== "/") return;

    const sections = ["home", "features", "communities", "contact"];
    
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 100;
      
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial check

    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname, isPublicPage]);

  return (
    <header className="public-navbar-container">
      <nav className="public-navbar">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo">
          <div className="brand-icon-box">
            <FaTint />
          </div>
          <div className="brand-text">
            <span className="brand-title">WaterFlow</span>
            <span className="brand-subtitle">Smart Apportionment System</span>
          </div>
        </Link>

        {/* Public Nav Links */}
        <ul className={`public-nav-links ${mobileMenuOpen ? "active" : ""}`}>
          <li><Link to="/" onClick={() => setMobileMenuOpen(false)} className={activeSection === "home" ? "active-link" : ""}>Home</Link></li>
          <li><a href="#features" onClick={() => setMobileMenuOpen(false)} className={activeSection === "features" ? "active-link" : ""}>Features</a></li>
          <li><a href="#communities" onClick={() => setMobileMenuOpen(false)} className={activeSection === "communities" ? "active-link" : ""}>Communities</a></li>
          <li><a href="#contact" onClick={() => setMobileMenuOpen(false)} className={activeSection === "contact" ? "active-link" : ""}>Contact</a></li>
        </ul>

        {/* Auth Action Buttons */}
        <div className="public-nav-actions">
          <div className="auth-btn-group">
            {user && (
              <Link to={getDashboardPath()} className="btn btn-secondary btn-sm">
                <FaTachometerAlt /> Dashboard
              </Link>
            )}
            <Link to="/login" className="btn btn-secondary btn-sm">
              <FaSignInAlt /> Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              <FaUserPlus /> Register
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="mobile-toggle-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;