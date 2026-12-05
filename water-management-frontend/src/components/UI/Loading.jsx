import React from "react";
import "./Loading.css";

const Spinner = ({ size = "md", color = "primary", className = "" }) => {
  const sizeClasses = `spinner-${size}`;
  const colorClasses = `spinner-${color}`;
  
  return (
    <div className={`spinner ${sizeClasses} ${colorClasses} ${className}`} />
  );
};

const Skeleton = ({
  variant = "text",
  width = "100%",
  height = "auto",
  className = "",
  count = 1,
  ...props
}) => {
  const variantClasses = `skeleton-${variant}`;
  
  const skeletons = Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      className={`skeleton ${variantClasses} ${className}`}
      style={{ width, height }}
      {...props}
    />
  ));

  return <>{skeletons}</>;
};

const Loading = ({ 
  type = "spinner", 
  size = "md", 
  color = "primary",
  text = "Loading...",
  fullScreen = false,
  className = "",
  ...props 
}) => {
  const containerClasses = fullScreen ? "loading-fullscreen" : "loading-inline";
  
  return (
    <div className={`loading-container ${containerClasses} ${className}`}>
      {type === "spinner" && <Spinner size={size} color={color} />}
      {type === "dots" && <DotsLoader color={color} />}
      {type === "pulse" && <PulseLoader color={color} />}
      {text && <p className="loading-text">{text}</p>}
    </div>
  );
};

const DotsLoader = ({ color = "primary" }) => {
  return (
    <div className="dots-loader">
      <span className={`dot dot-${color}`}></span>
      <span className={`dot dot-${color}`}></span>
      <span className={`dot dot-${color}`}></span>
    </div>
  );
};

const PulseLoader = ({ color = "primary" }) => {
  return (
    <div className="pulse-loader">
      <div className={`pulse pulse-${color}`}></div>
      <div className={`pulse pulse-${color}`}></div>
      <div className={`pulse pulse-${color}`}></div>
    </div>
  );
};

export default Loading;
export { Spinner, Skeleton, DotsLoader, PulseLoader };
