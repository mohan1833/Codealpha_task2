import React from "react";
import { Link } from "react-router-dom";
import { FaWater, FaHome } from "react-icons/fa";

function NotFound() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "var(--bg-main)", color: "var(--text-main)", padding: "2rem", textAlign: "center" }}>
      <div style={{ width: "80px", height: "80px", borderRadius: "20px", background: "linear-gradient(135deg, var(--primary), var(--secondary))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem", color: "#fff", marginBottom: "1.5rem" }}>
        <FaWater />
      </div>
      <h1 style={{ fontSize: "4rem", fontWeight: 800 }}>404</h1>
      <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>Page Not Found</h2>
      <p style={{ color: "var(--text-muted)", maxWidth: "400px", marginBottom: "2rem" }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="btn btn-primary">
        <FaHome /> Back to Home Page
      </Link>
    </div>
  );
}

export default NotFound;
