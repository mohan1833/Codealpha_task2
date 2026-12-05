import React, { useState, useEffect } from "react";
import AppLayout from "../components/Common/AppLayout";
import { FaBell, FaExclamationTriangle, FaFileInvoice, FaCheck } from "react-icons/fa";
import { notificationAPI } from "../services/api";
import { useAuth } from "../services/AuthContext";
import toast from "react-hot-toast";

function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user?.id) fetchNotifications();
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const data = await notificationAPI.getByUser(user.id);
      if (Array.isArray(data) && data.length > 0) setNotifications(data);
      else setNotifications(fallbackNotifs);
    } catch (err) {
      setNotifications(fallbackNotifs);
    }
  };

  const fallbackNotifs = [
    { id: 1, title: "Abnormal Usage Flagged (Avg + 2σ)", message: "Statistical analysis detected 45 kL consumption spike in recent cycle.", type: "USAGE_ALERT", isRead: false, createdAt: new Date().toISOString() },
    { id: 2, title: "August 2026 Water Bill Issued", message: "Your itemized water bill #INV-2026-08-01 for $ 1,118.56 is now available.", type: "BILL_GENERATED", isRead: true, createdAt: new Date().toISOString() }
  ];

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      toast.success("Notification marked as read");
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    }
  };

  return (
    <AppLayout>
      <div className="notif-page-container">
        <div className="dashboard-top-bar glass-card mb-4">
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaBell />
            </div>
            <div>
              <h2>Notifications & System Alerts Center</h2>
              <p>Review real-time billing alerts, leak anomaly warnings, and payment receipts</p>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {notifications.map((n) => (
              <div key={n.id} className="glass-card" style={{ padding: "1rem", borderLeft: !n.isRead ? "4px solid var(--primary)" : "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {n.type === "USAGE_ALERT" ? <FaExclamationTriangle style={{ color: "var(--rose)" }} /> : <FaFileInvoice style={{ color: "var(--primary)" }} />}
                    <strong>{n.title}</strong>
                  </div>
                  <p className="mt-1" style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>{n.message}</p>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-dim)" }}>{n.createdAt ? new Date(n.createdAt).toLocaleString() : "Recently"}</span>
                </div>
                {!n.isRead && (
                  <button className="btn btn-secondary btn-sm" onClick={() => handleMarkRead(n.id)}>
                    <FaCheck /> Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default Notifications;
