import React from "react";
import "./DashboardCard.css";

function DashboardCard({ title, value, subtext, icon, color = "blue", badge, onClick }) {
  const handleKeyDown = (e) => {
    if (onClick && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={`glass-card dashboard-stat-card border-${color} ${onClick ? "clickable" : ""}`}
      onClick={onClick}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={handleKeyDown}
      role={onClick ? "button" : undefined}
      style={{ cursor: onClick ? "pointer" : "default", transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }}
    >
      <div className="card-top-row">
        <span className="card-title">{title}</span>
        <div className={`icon-box ${color}`}>
          {icon}
        </div>
      </div>
      <div className="card-value">{value}</div>
      <div className="card-bottom-row">
        {subtext && <span className="card-subtext">{subtext}</span>}
        {badge && <span className={`badge badge-${color}`}>{badge}</span>}
      </div>
    </div>
  );
}

export default DashboardCard;
