import React from "react";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import AboutComponent from "../components/About/About";
import { FaTint, FaShieldAlt, FaChartLine, FaLeaf, FaUsers } from "react-icons/fa";

function About() {
  return (
    <div className="page-wrapper">
      <Navbar />

      <section style={{ padding: "4rem 2rem 2rem 2rem", textAlign: "center", maxWidth: "1000px", margin: "0 auto" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.5rem 1rem",
            borderRadius: "9999px",
            background: "var(--primary-glow)",
            color: "var(--primary)",
            fontSize: "0.85rem",
            fontWeight: "700",
            marginBottom: "1rem"
          }}
        >
          <FaTint /> ENTERPRISE WATER GOVERNANCE
        </div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "800", marginBottom: "1rem" }}>
          Empowering Communities with Transparent Water Management
        </h1>
        <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", lineHeight: "1.7", maxWidth: "800px", margin: "0 auto 2.5rem auto" }}>
          WaterFlow is an end-to-end smart water apportionment and utility management platform built for gated apartment communities, commercial complexes, and municipal housing. We bridge telemetry, dynamic tiered pricing, and automated billing into one seamless experience.
        </p>

        {/* Value Pillars */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem", marginTop: "3rem" }}>
          <div className="glass-card" style={{ padding: "1.75rem", textAlign: "left" }}>
            <div style={{ fontSize: "2rem", color: "var(--primary)", marginBottom: "1rem" }}><FaShieldAlt /></div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: "700", marginBottom: "0.5rem" }}>Audit-Grade Accuracy</h3>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
              Automated meter reading logs and tiered tariffs eliminate calculation disputes and billing errors.
            </p>
          </div>

          <div className="glass-card" style={{ padding: "1.75rem", textAlign: "left" }}>
            <div style={{ fontSize: "2rem", color: "var(--emerald)", marginBottom: "1rem" }}><FaLeaf /></div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: "700", marginBottom: "0.5rem" }}>Water Conservation</h3>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
              Consumption analytics identify leaks and abnormal usage patterns before they result in waste.
            </p>
          </div>

          <div className="glass-card" style={{ padding: "1.75rem", textAlign: "left" }}>
            <div style={{ fontSize: "2rem", color: "var(--secondary)", marginBottom: "1rem" }}><FaChartLine /></div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: "700", marginBottom: "0.5rem" }}>Cost Apportionment</h3>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
              Fair allocation of common area water and bulk water purchases based on actual unit consumption.
            </p>
          </div>

          <div className="glass-card" style={{ padding: "1.75rem", textAlign: "left" }}>
            <div style={{ fontSize: "2rem", color: "var(--purple)", marginBottom: "1rem" }}><FaUsers /></div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: "700", marginBottom: "0.5rem" }}>Resident Portal</h3>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
              Empower apartment owners and tenants to view instant bills, payment history, and usage breakdowns.
            </p>
          </div>
        </div>
      </section>

      <AboutComponent />

      <Footer />
    </div>
  );
}

export default About;
