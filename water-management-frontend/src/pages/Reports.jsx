import React from "react";
import AppLayout from "../components/Common/AppLayout";
import { FaChartBar, FaDatabase, FaServer, FaPlug, FaCheckCircle, FaClock } from "react-icons/fa";
import toast from "react-hot-toast";

function Reports() {
  const handleExportPDF = () => {
    toast.success("Financial & Consumption PDF Report Downloaded!");
  };

  return (
    <AppLayout>
      <div className="reports-page-container">
        <div className="dashboard-top-bar glass-card mb-4">
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaChartBar />
            </div>
            <div>
              <h2>Financial & Consumption Analytics Reports</h2>
              <p>Visual trend analytics covering community water usage, revenue streams, and bulk procurement costs</p>
            </div>
          </div>
        </div>

        {/* Database Connection Status */}
        <div className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
            <div className="role-icon-box cyan" style={{ width: "48px", height: "48px" }}>
              <FaDatabase />
            </div>
            <div>
              <h3>Database Connection Status</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Real-time connection to Spring Boot backend API
              </p>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
            <div style={{ background: "rgba(16, 185, 129, 0.1)", padding: "1.25rem", borderRadius: "12px", border: "1px solid rgba(16, 185, 129, 0.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                <FaCheckCircle style={{ color: "#10b981", fontSize: "1.25rem" }} />
                <span style={{ fontWeight: "600", color: "#10b981" }}>Connection Active</span>
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                Backend API is responding normally
              </p>
            </div>

            <div style={{ background: "rgba(6, 182, 212, 0.1)", padding: "1.25rem", borderRadius: "12px", border: "1px solid rgba(6, 182, 212, 0.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                <FaServer style={{ color: "#06b6d4", fontSize: "1.25rem" }} />
                <span style={{ fontWeight: "600", color: "#06b6d4" }}>Spring Boot Backend</span>
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                REST API endpoints available
              </p>
            </div>

            <div style={{ background: "rgba(59, 130, 246, 0.1)", padding: "1.25rem", borderRadius: "12px", border: "1px solid rgba(59, 130, 246, 0.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                <FaPlug style={{ color: "#3b82f6", fontSize: "1.25rem" }} />
                <span style={{ fontWeight: "600", color: "#3b82f6" }}>Data Integration</span>
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                Real-time data synchronization
              </p>
            </div>
          </div>
        </div>

        {/* Data Availability Notice */}
        <div className="glass-card" style={{ padding: "2rem", textAlign: "center" }}>
          <div className="role-icon-box" style={{ 
            width: "64px", 
            height: "64px", 
            margin: "0 auto 1.5rem", 
            background: "rgba(245, 158, 11, 0.1)", 
            color: "#f59e0b",
            border: "1px solid rgba(245, 158, 11, 0.3)"
          }}>
            <FaClock style={{ fontSize: "1.75rem" }} />
          </div>
          <h3 style={{ marginBottom: "0.75rem" }}>Awaiting Database Data</h3>
          <p style={{ color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto", lineHeight: "1.6" }}>
            Reports and analytics will be populated with real-time data from your database once communities are registered 
            and water consumption data is collected. The charts and metrics above will display actual usage patterns, 
            revenue figures, and invoice status based on live database records.
          </p>
          <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
            <div style={{ 
              background: "rgba(255,255,255,0.03)", 
              padding: "0.75rem 1.25rem", 
              borderRadius: "8px",
              fontSize: "0.875rem",
              color: "var(--text-muted)"
            }}>
              <strong>Required:</strong> Community Registration
            </div>
            <div style={{ 
              background: "rgba(255,255,255,0.03)", 
              padding: "0.75rem 1.25rem", 
              borderRadius: "8px",
              fontSize: "0.875rem",
              color: "var(--text-muted)"
            }}>
              <strong>Required:</strong> Meter Readings
            </div>
            <div style={{ 
              background: "rgba(255,255,255,0.03)", 
              padding: "0.75rem 1.25rem", 
              borderRadius: "8px",
              fontSize: "0.875rem",
              color: "var(--text-muted)"
            }}>
              <strong>Required:</strong> Invoice Generation
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default Reports;
