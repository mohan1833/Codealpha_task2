import React from "react";
import { FaArrowUp, FaArrowDown, FaMinus } from "react-icons/fa";
import "./StatsCard.css";

const StatsCard = ({
  title,
  value,
  subtext,
  icon,
  trend,
  trendValue,
  color = "primary",
  loading = false,
  className = "",
  onClick,
  ...props
}) => {
  const baseClasses = "stats-card";
  const colorClasses = `stats-card-${color}`;
  const loadingClass = loading ? "stats-card-loading" : "";
  const clickableClass = onClick ? "stats-card-clickable" : "";

  const combinedClasses = [
    baseClasses,
    colorClasses,
    loadingClass,
    clickableClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const renderTrend = () => {
    if (!trend) return null;

    const trendIcon = trend === "up" ? <FaArrowUp /> : trend === "down" ? <FaArrowDown /> : <FaMinus />;
    const trendClass = `stats-trend-${trend}`;

    return (
      <div className={`stats-trend ${trendClass}`}>
        {trendIcon}
        <span>{trendValue}</span>
      </div>
    );
  };

  const handleClick = () => {
    if (onClick && !loading) {
      onClick();
    }
  };

  return (
    <div className={combinedClasses} onClick={handleClick} {...props}>
      <div className="stats-card-header">
        <div className={`stats-card-icon stats-card-icon-${color}`}>
          {icon}
        </div>
        {renderTrend()}
      </div>
      <div className="stats-card-body">
        <h3 className="stats-card-title">{title}</h3>
        <p className="stats-card-value">{loading ? "..." : value}</p>
        {subtext && <p className="stats-card-subtext">{subtext}</p>}
      </div>
    </div>
  );
};

export default StatsCard;
