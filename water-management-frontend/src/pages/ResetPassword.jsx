import React, { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { FaTint, FaLock, FaCheckCircle } from "react-icons/fa";
import toast from "react-hot-toast";
import { authAPI } from "../services/api";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Invalid password reset link.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const msg = await authAPI.resetPassword(token, newPassword);
      setSuccess(true);
      toast.success(msg || "Password reset successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Reset link is invalid or has expired. Please request a new password reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="register-container" style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem 1rem" }}>
        <div className="glass-card" style={{ width: "420px", maxWidth: "90vw", padding: "2rem" }}>
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <div className="logo-icon-wrapper" style={{ margin: "0 auto 1rem auto" }}>
              <FaTint className="logo-icon" />
            </div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700" }}>Set New Password</h2>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
              Enter your new secure password below
            </p>
          </div>

          {!token ? (
            <div style={{ textAlign: "center", padding: "1rem 0" }}>
              <p style={{ color: "var(--danger)", fontSize: "0.9rem", marginBottom: "1rem" }}>
                Missing or invalid password reset token.
              </p>
              <Link to="/login" className="btn btn-primary btn-full">Go to Login</Link>
            </div>
          ) : success ? (
            <div style={{ textAlign: "center", padding: "1rem 0" }}>
              <FaCheckCircle style={{ fontSize: "3rem", color: "var(--success)", marginBottom: "1rem" }} />
              <h4 style={{ fontSize: "1.1rem", fontWeight: "600" }}>Password Updated!</h4>
              <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", margin: "0.5rem 0 1.5rem 0" }}>
                Your password has been reset successfully. You can now login with your new credentials.
              </p>
              <button className="btn btn-primary btn-full" onClick={() => navigate("/login")}>
                Go to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: "1.25rem" }}>
                <label>New Password</label>
                <div className="input-with-icon">
                  <FaLock className="field-icon" />
                  <input
                    type="password"
                    className="form-input"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label>Confirm Password</label>
                <div className="input-with-icon">
                  <FaLock className="field-icon" />
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? "Resetting Password..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default ResetPassword;
