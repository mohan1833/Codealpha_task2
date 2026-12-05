import React from "react";
import { Link } from "react-router-dom";
import { FaShieldAlt, FaHome, FaSignInAlt } from "react-icons/fa";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";

function Unauthorized() {
  return (
    <div className="page-wrapper">
      <Navbar />
      <div
        style={{
          minHeight: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem"
        }}
      >
        <div
          className="glass-card"
          style={{
            maxWidth: "500px",
            width: "100%",
            padding: "3rem 2rem",
            textAlign: "center"
          }}
        >
          <div
            style={{
              width: "70px",
              height: "70px",
              borderRadius: "50%",
              background: "var(--danger-glow)",
              color: "var(--danger)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "2.2rem",
              margin: "0 auto 1.5rem auto"
            }}
          >
            <FaShieldAlt />
          </div>

          <span className="badge badge-danger" style={{ marginBottom: "1rem" }}>
            ERROR 403: ACCESS DENIED
          </span>

          <h2 style={{ fontSize: "1.75rem", fontWeight: "800", marginBottom: "0.75rem" }}>
            Unauthorized Portal Access
          </h2>

          <p style={{ fontSize: "0.95rem", color: "var(--text-muted)", lineHeight: "1.6", marginBottom: "2rem" }}>
            You do not have the required administrative permissions to access this page. Please sign in with an account having sufficient privileges.
          </p>

          <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
            <Link to="/" className="btn btn-secondary">
              <FaHome /> Go to Home
            </Link>
            <Link to="/login" className="btn btn-primary">
              <FaSignInAlt /> Switch Account
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Unauthorized;
