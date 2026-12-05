import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaUserShield, FaBuilding, FaHome, FaCheck, FaTimes, FaPlus, FaDownload, FaExclamationTriangle } from "react-icons/fa";
import "./DashboardPreview.css";

function DashboardPreview() {
  const [activeRole, setActiveRole] = useState("super_admin");

  return (
    <section id="preview" className="preview-section">
      <div className="section-header">
        <span className="section-tag">Interactive Interface Showcase</span>
        <h2 className="section-title">Explore the 3 Specialized Dashboards</h2>
        <p className="section-subtitle">
          See how Super Admins, Community Admins, and Residents interact with their tailored management panels.
        </p>

        {/* Role Switcher Pills */}
        <div className="role-switcher-pills">
          <button
            className={`pill-btn ${activeRole === "super_admin" ? "active" : ""}`}
            onClick={() => setActiveRole("super_admin")}
          >
            <FaUserShield /> 1. Super Admin Dashboard
          </button>
          <button
            className={`pill-btn ${activeRole === "community_admin" ? "active" : ""}`}
            onClick={() => setActiveRole("community_admin")}
          >
            <FaBuilding /> 2. Community Admin Dashboard
          </button>
          <button
            className={`pill-btn ${activeRole === "resident" ? "active" : ""}`}
            onClick={() => setActiveRole("resident")}
          >
            <FaHome /> 3. Residence Dashboard
          </button>
        </div>
      </div>

      {/* Dynamic Interactive Card Display */}
      <div className="glass-card preview-card">
        {activeRole === "super_admin" && (
          <div className="mock-dashboard-content">
            <div className="mock-header">
              <div>
                <h3>Super Admin Control Panel</h3>
                <p>System Overview & Community Admin Approval Requests</p>
              </div>
              <Link to="/login" className="btn btn-primary btn-sm">Demo Login as Super Admin</Link>
            </div>

            <div className="mock-stats-row">
              <div className="mock-stat">
                <span className="stat-num">3</span>
                <span className="stat-label">Pending Admin Requests</span>
              </div>
              <div className="mock-stat">
                <span className="stat-num">14</span>
                <span className="stat-label">Active Communities</span>
              </div>
              <div className="mock-stat">
                <span className="stat-num">1,820</span>
                <span className="stat-label">Total Metered Units</span>
              </div>
            </div>

            <div className="mock-table-wrapper">
              <h4 className="mock-table-title">Pending Community Requests</h4>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Community</th>
                    <th>Applicant Admin</th>
                    <th>Flats</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Green Valley Heights</td>
                    <td>Rajesh Kumar (rajesh.k@greenvalley.com)</td>
                    <td>120</td>
                    <td>Jul 28, 2026</td>
                    <td>
                      <div className="mock-actions">
                        <button className="btn btn-success btn-sm"><FaCheck /> Approve</button>
                        <button className="btn btn-danger btn-sm"><FaTimes /> Reject</button>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td>Blue Oaks Residency</td>
                    <td>Priya Sharma (priya@blueoaks.org)</td>
                    <td>85</td>
                    <td>Jul 29, 2026</td>
                    <td>
                      <div className="mock-actions">
                        <button className="btn btn-success btn-sm"><FaCheck /> Approve</button>
                        <button className="btn btn-danger btn-sm"><FaTimes /> Reject</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeRole === "community_admin" && (
          <div className="mock-dashboard-content">
            <div className="mock-header">
              <div>
                <h3>Community Admin Panel (Sunview Apartments)</h3>
                <p>Meter Uploads, Tariff Engine & Resident Invitations</p>
              </div>
              <Link to="/login" className="btn btn-primary btn-sm">Demo Login as Community Admin</Link>
            </div>

            <div className="mock-stats-row">
              <div className="mock-stat">
                <span className="stat-num">485 KL</span>
                <span className="stat-label">Monthly Water Consumption</span>
              </div>
              <div className="mock-stat">
                <span className="stat-num">₹ 33,000</span>
                <span className="stat-label">Bulk Water Expenditure</span>
              </div>
              <div className="mock-stat">
                <span className="stat-num">64</span>
                <span className="stat-label">Active Household Units</span>
              </div>
            </div>

            <div className="mock-grid-two">
              <div className="mock-sub-box">
                <h4><FaPlus /> Send Resident Invitation</h4>
                <p className="text-dim">Generate unique access code for flat registration</p>
                <div className="mock-form-row">
                  <span className="fake-input">Flat: A-102 | Email: resident@sunview.com</span>
                  <button className="btn btn-primary btn-sm">Send Code</button>
                </div>
              </div>

              <div className="mock-sub-box">
                <h4>Tiered Tariff Engine Configuration</h4>
                <div className="tariff-preview-row">
                  <span className="badge badge-info">Tier 1 (0 - 10k L): ₹0.05 / L</span>
                  <span className="badge badge-pending">Tier 2 (10k - 20k L): ₹0.08 / L</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeRole === "resident" && (
          <div className="mock-dashboard-content">
            <div className="mock-header">
              <div>
                <h3>Residence Dashboard (Flat A-101)</h3>
                <p>Household Consumption, Bill Breakdown & Anomaly Alerts</p>
              </div>
              <Link to="/login" className="btn btn-primary btn-sm">Demo Login as Resident</Link>
            </div>

            <div className="anomaly-alert-banner">
              <FaExclamationTriangle className="alert-bell" />
              <div>
                <strong>Midnight Flow Alert Detected!</strong>
                <p>Continuous consumption of 180L recorded between 2:15 AM - 4:30 AM on July 27th.</p>
              </div>
            </div>

            <div className="mock-stats-row">
              <div className="mock-stat">
                <span className="stat-num">14,000 L</span>
                <span className="stat-label">July Metered Usage</span>
              </div>
              <div className="mock-stat">
                <span className="stat-num">₹ 1,015.30</span>
                <span className="stat-label">Current Unpaid Bill</span>
              </div>
              <div className="mock-stat">
                <span className="stat-num">Tier 2</span>
                <span className="stat-label">Consumption Tariff Slab</span>
              </div>
            </div>

            <div className="mock-sub-box">
              <div className="mock-header">
                <h4>Itemized Cost Apportionment Breakdown</h4>
                <button className="btn btn-secondary btn-sm"><FaDownload /> PDF Invoice</button>
              </div>
              <div className="bill-item-row">
                <span>Metered Household Usage (14,000 L @ Tier 2)</span>
                <strong>₹ 820.00</strong>
              </div>
              <div className="bill-item-row">
                <span>Shared Area Cost Apportionment (Lobby/Pool/Garden)</span>
                <strong>₹ 195.30</strong>
              </div>
              <div className="bill-item-row total">
                <span>Total Amount Due</span>
                <strong>₹ 1,015.30</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default DashboardPreview;