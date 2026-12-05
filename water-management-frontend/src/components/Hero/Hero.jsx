import React from "react";
import { Link } from "react-router-dom";
import { FaTint, FaShieldAlt, FaChartLine, FaBell, FaArrowRight, FaCheckCircle, FaSignInAlt } from "react-icons/fa";
import "./Hero.css";

function Hero() {
  return (
    <section id="home" className="hero-section">
      <div className="hero-container">
        {/* Left Text Content */}
        <div className="hero-content">
          <div className="hero-badge">
            <FaTint className="badge-icon" />
            <span>Smart Water Management & Billing Platform</span>
          </div>

          <h1 className="hero-title">
            Intelligent Water Apportionment & <span className="text-gradient">Automated Billing</span>
          </h1>

          <p className="hero-description">
            Transform multi-household water billing with automated telemetry, tiered consumption tariffs, bulk tanker cost distribution, unmetered area fallbacks, and real-time statistical leak detection (μ + 2σ).
          </p>

          <div className="hero-actions">
            <Link to="/login" className="btn btn-primary btn-lg">
              <FaSignInAlt /> Sign In to Dashboard
            </Link>
            <Link to="/register" className="btn btn-secondary btn-lg">
              Register Community <FaArrowRight />
            </Link>
          </div>

          <div className="hero-trust">
            <div className="trust-item"><FaCheckCircle className="check-icon" /> Tiered Tariffs</div>
            <div className="trust-item"><FaCheckCircle className="check-icon" /> Bulk Cost Allocation</div>
            <div className="trust-item"><FaCheckCircle className="check-icon" /> Automated PDF Invoices</div>
          </div>
        </div>

        {/* Right Graphic Preview */}
        <div className="hero-graphic">
          <div className="glass-card main-preview-card">
            <div className="preview-header">
              <div className="status-indicator">
                <span className="dot pulse"></span>
                <span>Live Community Monitor: Sunview Heights</span>
              </div>
              <span className="badge badge-approved">Active Cycle</span>
            </div>

            <div className="metrics-grid">
              <div className="metric-box">
                <div className="metric-icon-bg cyan">
                  <FaChartLine />
                </div>
                <div className="metric-details">
                  <span className="metric-label">Total Monthly Usage</span>
                  <span className="metric-value">485,000 L</span>
                </div>
              </div>

              <div className="metric-box">
                <div className="metric-icon-bg blue">
                  <FaShieldAlt />
                </div>
                <div className="metric-details">
                  <span className="metric-label">Shared Apportionment</span>
                  <span className="metric-value">₹ 195.30 / Flat</span>
                </div>
              </div>
            </div>

            {/* Anomaly Notification Preview */}
            <div className="anomaly-alert-banner">
              <FaBell className="alert-bell" />
              <div>
                <strong>Statistical Anomaly Flagged!</strong>
                <p>Midnight spike in Flat B-204 (μ + 2σ Leak Alert).</p>
              </div>
            </div>

            {/* Live Chart Visual Bar */}
            <div className="chart-preview-container">
              <div className="chart-bar-group">
                <div className="bar" style={{ height: "60%" }}></div>
                <div className="bar" style={{ height: "80%" }}></div>
                <div className="bar anomaly-bar" style={{ height: "100%" }}></div>
                <div className="bar" style={{ height: "50%" }}></div>
                <div className="bar" style={{ height: "65%" }}></div>
              </div>
              <span className="chart-caption">Real-time Hourly Telemetry Stream</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;