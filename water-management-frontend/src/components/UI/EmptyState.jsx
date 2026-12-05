import React from "react";
import { FaInbox, FaFolderOpen, FaExclamationCircle } from "react-icons/fa";

function EmptyState({
  title = "No Data Found",
  description = "There are no items to display at this moment.",
  icon,
  actionText,
  onAction
}) {
  return (
    <div className="empty-state-card">
      <div className="empty-state-icon">
        {icon || <FaInbox />}
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{description}</p>
      {actionText && onAction && (
        <button className="btn btn-primary btn-sm" onClick={onAction}>
          {actionText}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
