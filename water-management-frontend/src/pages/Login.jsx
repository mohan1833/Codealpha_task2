import React, { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  FaTint,
  FaUserShield,
  FaBuilding,
  FaHome,
  FaLock,
  FaEnvelope,
  FaSignInAlt,
  FaKey
} from "react-icons/fa";

import { useAuth } from "../services/AuthContext";
import { authAPI } from "../services/api";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import "./Login.css";

import ForgotPasswordModal from "../components/UI/ForgotPasswordModal";

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();

  const [selectedRole, setSelectedRole] = useState(searchParams.get("role") || "RESIDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setErrorMsg("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    // Check locally registered accounts (e.g. resident setup or registered admins)
    const existingResidents = JSON.parse(localStorage.getItem("wm_residents") || "[]");
    const matchedResident = existingResidents.find(
      r => r.email === cleanEmail && r.password === password
    );

    try {
      // 1. Try real database backend authentication
      const response = await authAPI.login(cleanEmail, password);
      
      const userRole = response.role || (matchedResident ? "RESIDENT" : selectedRole);
      const userData = {
        id: response.id || response.userId || matchedResident?.id || Date.now(),
        name: response.fullName || response.name || matchedResident?.name || (userRole === "SUPER_ADMIN" ? "Super Admin" : userRole === "COMMUNITY_ADMIN" ? "Community Admin" : "Resident User"),
        email: cleanEmail,
        flatNo: response.flatNo || matchedResident?.flatNo || "",
        meterNumber: response.meterNumber || matchedResident?.meterNumber || "",
        communityName: response.communityName || matchedResident?.communityName || "",
        role: userRole,
        token: response.token || `token-${Date.now()}`
      };
      login(userData);

      if (userData.role === "SUPER_ADMIN") {
        navigate("/dashboard/super-admin");
      } else if (userData.role === "COMMUNITY_ADMIN") {
        navigate("/dashboard/community-admin");
      } else {
        navigate("/dashboard/resident");
      }
    } catch (error) {
      // 2. If API fails, check if credentials match locally registered user account
      if (matchedResident) {
        const userData = {
          id: matchedResident.id || Date.now(),
          name: matchedResident.name,
          email: matchedResident.email,
          flatNo: matchedResident.flatNo || "",
          meterNumber: matchedResident.meterNumber || "",
          communityName: matchedResident.communityName || "",
          role: matchedResident.role || "RESIDENT",
          token: `token-${Date.now()}`
        };
        login(userData);

        if (userData.role === "SUPER_ADMIN") {
          navigate("/dashboard/super-admin");
        } else if (userData.role === "COMMUNITY_ADMIN") {
          navigate("/dashboard/community-admin");
        } else {
          navigate("/dashboard/resident");
        }
      } else {
        const msg = typeof error === "string" 
          ? error 
          : error?.response?.data?.message || error?.message || "Invalid email or password. Please check your credentials.";
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />

      <div className="login-container">
        <div className="glass-card login-card">
          <div className="login-header">
            <div className="logo-icon-wrapper">
              <FaTint className="logo-icon" />
            </div>
            <h2>Sign In to WaterFlow</h2>
            <p>Access your intelligent water monitoring & billing portal</p>
          </div>

          <div className="role-selector-tabs">
            <button
              type="button"
              className={`role-tab ${selectedRole === "SUPER_ADMIN" ? "active" : ""}`}
              onClick={() => handleRoleSelect("SUPER_ADMIN")}
            >
              <FaUserShield /> Super Admin
            </button>

            <button
              type="button"
              className={`role-tab ${selectedRole === "COMMUNITY_ADMIN" ? "active" : ""}`}
              onClick={() => handleRoleSelect("COMMUNITY_ADMIN")}
            >
              <FaBuilding /> Community Admin
            </button>

            <button
              type="button"
              className={`role-tab ${selectedRole === "RESIDENT" ? "active" : ""}`}
              onClick={() => handleRoleSelect("RESIDENT")}
            >
              <FaHome /> Resident
            </button>
          </div>

          {errorMsg && <div className="error-banner mt-3">{errorMsg}</div>}

          <form onSubmit={handleLogin} className="login-form mt-3" autoComplete="off">
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <FaEnvelope className="field-icon" />
                <input
                  type="email"
                  className="form-input"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="off"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label>Password</label>
                <button
                  type="button"
                  style={{ background: "none", border: "none", color: "var(--primary)", fontSize: "0.75rem", cursor: "pointer", fontWeight: "600" }}
                  onClick={() => setForgotModalOpen(true)}
                >
                  Forgot Password?
                </button>
              </div>
              <div className="input-with-icon">
                <FaLock className="field-icon" />
                <input
                  type="password"
                  className="form-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? (
                "Logging in..."
              ) : (
                <>
                  Sign In to Dashboard <FaSignInAlt />
                </>
              )}
            </button>
          </form>

          {selectedRole === "COMMUNITY_ADMIN" && (
            <div className="login-footer-link">
              <p>
                New Apartment Community?
                <Link to="/register"> Register Community Here</Link>
              </p>
            </div>
          )}
        </div>
      </div>

      <ForgotPasswordModal isOpen={forgotModalOpen} onClose={() => setForgotModalOpen(false)} />

      <Footer />
    </div>
  );
}

export default Login;