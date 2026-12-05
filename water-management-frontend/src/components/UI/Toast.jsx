import React, { useEffect, useState } from "react";
import { FaCheck, FaTimes, FaExclamationCircle, FaInfoCircle, FaExclamationTriangle } from "react-icons/fa";
import "./Toast.css";

const Toast = ({
  id,
  type = "info",
  title,
  message,
  duration = 5000,
  onClose,
  position = "top-right",
  showClose = true,
  className = "",
  ...props
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      if (onClose) {
        onClose(id);
      }
    }, 300);
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return <FaCheck />;
      case "error":
        return <FaTimes />;
      case "warning":
        return <FaExclamationTriangle />;
      case "info":
      default:
        return <FaInfoCircle />;
    }
  };

  const baseClasses = "toast";
  const typeClasses = `toast-${type}`;
  const positionClasses = `toast-${position}`;
  const visibleClass = isVisible ? "toast-visible" : "toast-hidden";

  const combinedClasses = [
    baseClasses,
    typeClasses,
    positionClasses,
    visibleClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={combinedClasses} role="alert" {...props}>
      <div className="toast-icon">{getIcon()}</div>
      <div className="toast-content">
        {title && <h4 className="toast-title">{title}</h4>}
        {message && <p className="toast-message">{message}</p>}
      </div>
      {showClose && (
        <button
          className="toast-close"
          onClick={handleClose}
          aria-label="Close notification"
        >
          <FaTimes />
        </button>
      )}
    </div>
  );
};

const ToastContainer = ({ toasts = [], position = "top-right", onRemove }) => {
  const positionClasses = `toast-container-${position}`;

  return (
    <div className={`toast-container ${positionClasses}`}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          {...toast}
          position={position}
          onClose={onRemove}
        />
      ))}
    </div>
  );
};

export default Toast;
export { ToastContainer };
