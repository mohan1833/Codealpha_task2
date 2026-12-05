import React, { useState, useRef, useEffect } from "react";
import { FaChevronDown } from "react-icons/fa";
import "./Dropdown.css";

const Dropdown = ({
  trigger,
  children,
  placement = "bottom-right",
  disabled = false,
  className = "",
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const baseClasses = "dropdown";
  const placementClasses = `dropdown-${placement}`;
  const disabledClass = disabled ? "dropdown-disabled" : "";
  const openClass = isOpen ? "dropdown-open" : "";

  const combinedClasses = [
    baseClasses,
    placementClasses,
    disabledClass,
    openClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={combinedClasses} ref={dropdownRef} {...props}>
      <div
        ref={triggerRef}
        className="dropdown-trigger"
        onClick={handleToggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleToggle();
          }
        }}
        tabIndex={disabled ? -1 : 0}
        role="button"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {trigger}
        {!disabled && (
          <span className="dropdown-arrow">
            <FaChevronDown />
          </span>
        )}
      </div>
      {isOpen && (
        <div className="dropdown-menu" role="menu">
          {children}
        </div>
      )}
    </div>
  );
};

const DropdownItem = ({ children, onClick, disabled = false, danger = false, className = "", ...props }) => {
  const handleClick = (e) => {
    if (!disabled && onClick) {
      onClick(e);
    }
  };

  const baseClasses = "dropdown-item";
  const dangerClass = danger ? "dropdown-item-danger" : "";
  const disabledClass = disabled ? "dropdown-item-disabled" : "";

  const combinedClasses = [
    baseClasses,
    dangerClass,
    disabledClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={combinedClasses}
      onClick={handleClick}
      role="menuitem"
      tabIndex={disabled ? -1 : 0}
      {...props}
    >
      {children}
    </div>
  );
};

const DropdownDivider = () => {
  return <div className="dropdown-divider" role="separator" />;
};

const DropdownHeader = ({ children, className = "", ...props }) => {
  return (
    <div className={`dropdown-header ${className}`} {...props}>
      {children}
    </div>
  );
};

Dropdown.Item = DropdownItem;
Dropdown.Divider = DropdownDivider;
Dropdown.Header = DropdownHeader;

export default Dropdown;
