import React, { useState } from "react";
import { FaKey, FaEnvelope, FaTimes, FaCheckCircle } from "react-icons/fa";
import toast from "react-hot-toast";
import { authAPI } from "../../services/api";

function ForgotPasswordModal({ isOpen, onClose }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const msg = await authAPI.forgotPassword(email);
      setSubmitted(true);
      toast.success(msg || "Password reset email sent successfully.");
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message;
      toast.error(errMsg && !errMsg.includes("500") ? errMsg : "Unable to send reset email. Please check the email address and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setEmail("");
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="glass-card" style={{ width: "420px", maxWidth: "90vw", padding: "1.75rem", position: "relative" }}>
        <button
          onClick={handleReset}
          style={{
            position: "absolute",
            top: "1.25rem",
            right: "1.25rem",
            background: "transparent",
            border: "none",
            color: "var(--text-muted)",
            fontSize: "1.2rem",
            cursor: "pointer"
          }}
        >
          <FaTimes />
        </button>

        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div
            style={{
              width: "50px",
              height: "50px",
              borderRadius: "50%",
              background: "var(--primary-glow)",
              color: "var(--primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.4rem",
              margin: "0 auto 1rem auto"
            }}
          >
            <FaKey />
          </div>
          <h3 style={{ fontSize: "1.25rem", fontWeight: "700" }}>Reset Password</h3>
          <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
            Enter your registered email address to receive password reset link
          </p>
        </div>

        {submitted ? (
          <div style={{ textAlign: "center", padding: "1rem 0" }}>
            <FaCheckCircle style={{ fontSize: "2.5rem", color: "var(--success)", marginBottom: "0.75rem" }} />
            <h4 style={{ fontSize: "1rem", fontWeight: "600" }}>Reset Link Dispatched!</h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
              We've emailed instructions to <strong>{email}</strong>. Please check your inbox and follow the steps provided.
            </p>
            <button className="btn btn-primary btn-full mt-4" onClick={handleReset}>
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: "1.25rem" }}>
              <label>Registered Email Address</label>
              <div className="input-with-icon">
                <FaEnvelope className="field-icon" />
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@community.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button type="button" className="btn btn-secondary btn-full" onClick={handleReset}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ForgotPasswordModal;
