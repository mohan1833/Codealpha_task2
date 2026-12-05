import React, { useEffect, useRef } from "react";
import { FaTimes } from "react-icons/fa";
import "./Drawer.css";

const Drawer = ({
  isOpen = false,
  onClose,
  position = "right",
  size = "md",
  children,
  overlay = true,
  closeOnOverlay = true,
  closeOnEscape = true,
  className = "",
  ...props
}) => {
  const drawerRef = useRef(null);
  const previousActiveElement = useRef(null);

  useEffect(() => {
    if (isOpen) {
      // Store the previously focused element
      previousActiveElement.current = document.activeElement;
      
      // Focus the drawer
      if (drawerRef.current) {
        drawerRef.current.focus();
      }
      
      // Prevent body scroll
      document.body.style.overflow = "hidden";
      
      // Add escape key listener
      if (closeOnEscape) {
        const handleEscape = (e) => {
          if (e.key === "Escape") {
            onClose();
          }
        };
        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
      }
    } else {
      // Restore body scroll
      document.body.style.overflow = "";
      
      // Restore focus to previous element
      if (previousActiveElement.current) {
        previousActiveElement.current.focus();
      }
    }
  }, [isOpen, onClose, closeOnEscape]);

  const handleOverlayClick = (e) => {
    if (closeOnOverlay && e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {overlay && (
        <div
          className="drawer-overlay"
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}
      <div
        ref={drawerRef}
        className={`drawer drawer-${position} drawer-${size} ${className}`}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        {...props}
      >
        <div className="drawer-content">
          {children}
        </div>
      </div>
    </>
  );
};

const DrawerHeader = ({ children, onClose, className = "", ...props }) => {
  return (
    <div className={`drawer-header ${className}`} {...props}>
      <div className="drawer-header-content">{children}</div>
      {onClose && (
        <button
          className="drawer-close"
          onClick={onClose}
          aria-label="Close drawer"
        >
          <FaTimes />
        </button>
      )}
    </div>
  );
};

const DrawerBody = ({ children, className = "", ...props }) => {
  return (
    <div className={`drawer-body ${className}`} {...props}>
      {children}
    </div>
  );
};

const DrawerFooter = ({ children, className = "", ...props }) => {
  return (
    <div className={`drawer-footer ${className}`} {...props}>
      {children}
    </div>
  );
};

Drawer.Header = DrawerHeader;
Drawer.Body = DrawerBody;
Drawer.Footer = DrawerFooter;

export default Drawer;
