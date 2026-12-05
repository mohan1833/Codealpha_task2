import React, { useState } from "react";
import AppLayout from "../components/Common/AppLayout";
import { FaCog, FaSlidersH, FaBell, FaPalette } from "react-icons/fa";
import { useTheme } from "../services/ThemeContext";
import toast from "react-hot-toast";

function Settings() {
  const { theme, setTheme } = useTheme();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [inAppAlerts, setInAppAlerts] = useState(true);
  const [autoInvoiceEmail, setAutoInvoiceEmail] = useState(true);
  const [anomalyThreshold, setAnomalyThreshold] = useState(50);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    toast.success("System Settings Saved Successfully!");
  };

  return (
    <AppLayout>
      <div className="settings-page-container">
        <div className="dashboard-top-bar glass-card mb-4" style={{ marginBottom: "2rem" }}>
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaCog />
            </div>
            <div>
              <h2>System Settings & Preferences</h2>
              <p>Configure notification channels, usage anomaly thresholds, and theme customization</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveSettings}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "2rem" }}>
            {/* Theme Preference */}
            <div className="glass-card" style={{ padding: "1.5rem" }}>
              <h3><FaPalette /> Theme Customization</h3>
              <p className="text-muted mb-3" style={{ fontSize: "0.85rem" }}>Select your preferred workspace aesthetic</p>
              
              <div className="form-group">
                <label>Active Theme</label>
                <select
                  className="form-select"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                >
                  <option value="dark">Dark Glass (Default)</option>
                  <option value="light">Modern Light</option>
                  <option value="ocean">Deep Ocean</option>
                </select>
              </div>
            </div>

            {/* Notification Toggles */}
            <div className="glass-card" style={{ padding: "1.5rem" }}>
              <h3><FaBell /> Notification Preferences</h3>
              <p className="text-muted mb-3" style={{ fontSize: "0.85rem" }}>Enable alert channels for invoices and leak anomalies</p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} />
                  <span>Email Notifications (Invoices & Anomalies)</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={inAppAlerts} onChange={(e) => setInAppAlerts(e.target.checked)} />
                  <span>In-App Notification Drawer Alerts</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={autoInvoiceEmail} onChange={(e) => setAutoInvoiceEmail(e.target.checked)} />
                  <span>Auto-Dispatch HTML Email Invoices on Cycle Finalization</span>
                </label>
              </div>
            </div>
          </div>

          {/* Anomaly Limit Config */}
          <div className="glass-card mt-4" style={{ padding: "1.5rem", marginTop: "2rem" }}>
            <h3><FaSlidersH /> Usage Threshold & Anomaly Sensitivity</h3>
            <p className="text-muted mb-3" style={{ fontSize: "0.85rem" }}>Baseline threshold used by the Spring Boot Scheduler for flagging consumption spikes</p>

            <div className="form-group" style={{ maxWidth: "300px" }}>
              <label>Default Household Threshold (kL / cycle)</label>
              <input
                type="number"
                className="form-input"
                value={anomalyThreshold}
                onChange={(e) => setAnomalyThreshold(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary mt-3">
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

export default Settings;
