import React, { useState, useRef, useEffect } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";
import "./SearchBox.css";

const SearchBox = ({
  value = "",
  onChange,
  onClear,
  placeholder = "Search...",
  size = "md",
  autoFocus = false,
  disabled = false,
  loading = false,
  className = "",
  ...props
}) => {
  const [localValue, setLocalValue] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    if (onChange) {
      onChange(newValue);
    }
  };

  const handleClear = () => {
    setLocalValue("");
    if (onChange) {
      onChange("");
    }
    if (onClear) {
      onClear();
    }
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const showClearButton = localValue.length > 0 && !disabled && !loading;

  const baseClasses = "search-box";
  const sizeClasses = `search-box-${size}`;
  const disabledClass = disabled ? "search-box-disabled" : "";
  const loadingClass = loading ? "search-box-loading" : "";

  const combinedClasses = [
    baseClasses,
    sizeClasses,
    disabledClass,
    loadingClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={combinedClasses}>
      <div className="search-box-icon">
        {loading ? (
          <div className="search-box-spinner" />
        ) : (
          <FaSearch />
        )}
      </div>
      <input
        ref={inputRef}
        type="text"
        className="search-box-input"
        placeholder={placeholder}
        value={localValue}
        onChange={handleChange}
        disabled={disabled}
        {...props}
      />
      {showClearButton && (
        <button
          className="search-box-clear"
          onClick={handleClear}
          aria-label="Clear search"
          type="button"
        >
          <FaTimes />
        </button>
      )}
    </div>
  );
};

export default SearchBox;
