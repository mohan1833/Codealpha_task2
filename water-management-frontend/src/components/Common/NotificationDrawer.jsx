import React, { useState, useEffect } from "react";
import { FaTimes, FaBell, FaExclamationTriangle, FaFileInvoice, FaCheckDouble, FaCheck } from "react-icons/fa";
import { notificationAPI } from "../../services/api";
import "./NotificationDrawer.css";

function NotificationDrawer({ isOpen, onClose, userId, onUpdateUnread }) {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    if (isOpen && userId) {
      fetchNotifications();
    }
  }, [isOpen, userId]);

  const fetchNotifications = async () => {
    try {
      const data = await notificationAPI.getByUser(userId);
      if (Array.isArray(data)) {
        setNotifications(data);
        const unread = data.filter(n => !n.isRead).length;
        if (onUpdateUnread) onUpdateUnread(unread);
      }
    } catch (err) {
      console.warn("Failed fetching notifications:", err);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      const unread = notifications.filter(n => n.id !== id && !n.isRead).length;
      if (onUpdateUnread) onUpdateUnread(unread);
    } catch (err) {
      console.warn("Failed marking notification read:", err);
    }
  };

  if (!isOpen) return null;

  const filteredNotifs = notifications.filter(n => {
    if (filter === "UNREAD") return !n.isRead;
    if (filter === "ALERTS") return n.type === "USAGE_ALERT";
    if (filter === "BILLS") return n.type === "BILL_GENERATED" || n.type === "PAYMENT_RECEIPT";
    return true;
  });

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-panel glass-card" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title">
            <FaBell className="header-icon" />
            <h3>Notification Center</h3>
          </div>
          <button className="close-drawer-btn" onClick={onClose}><FaTimes /></button>
        </div>

        {/* Filter Tabs */}
        <div className="drawer-tabs">
          <button className={`tab-btn ${filter === "ALL" ? "active" : ""}`} onClick={() => setFilter("ALL")}>All</button>
          <button className={`tab-btn ${filter === "UNREAD" ? "active" : ""}`} onClick={() => setFilter("UNREAD")}>Unread</button>
          <button className={`tab-btn ${filter === "ALERTS" ? "active" : ""}`} onClick={() => setFilter("ALERTS")}>Alerts</button>
          <button className={`tab-btn ${filter === "BILLS" ? "active" : ""}`} onClick={() => setFilter("BILLS")}>Bills</button>
        </div>

        {/* Notification List */}
        <div className="drawer-body">
          {filteredNotifs.length === 0 ? (
            <div className="empty-notif-state">
              <FaBell style={{ fontSize: "2rem", opacity: 0.3 }} />
              <p>No notifications found in this category.</p>
            </div>
          ) : (
            filteredNotifs.map((n) => (
              <div key={n.id} className={`notif-card ${!n.isRead ? "unread" : ""}`}>
                <div className="notif-card-header">
                  <div className="notif-icon-type">
                    {n.type === "USAGE_ALERT" ? (
                      <FaExclamationTriangle style={{ color: "var(--rose)" }} />
                    ) : (
                      <FaFileInvoice style={{ color: "var(--primary)" }} />
                    )}
                    <strong>{n.title}</strong>
                  </div>
                  {!n.isRead && (
                    <button className="mark-read-btn" title="Mark as Read" onClick={() => handleMarkRead(n.id)}>
                      <FaCheck />
                    </button>
                  )}
                </div>
                <p className="notif-msg">{n.message}</p>
                <span className="notif-time">{n.createdAt ? new Date(n.createdAt).toLocaleString() : "Recently"}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default NotificationDrawer;
