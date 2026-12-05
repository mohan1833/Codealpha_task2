import React from "react";
import "./Card.css";

const Card = ({
  children,
  className = "",
  variant = "default",
  hoverable = false,
  clickable = false,
  onClick,
  padding = "md",
  ...props
}) => {
  const baseClasses = "card";
  const variantClasses = `card-${variant}`;
  const hoverableClass = hoverable ? "card-hoverable" : "";
  const clickableClass = clickable ? "card-clickable" : "";
  const paddingClass = padding !== "md" ? `card-padding-${padding}` : "";

  const combinedClasses = [
    baseClasses,
    variantClasses,
    hoverableClass,
    clickableClass,
    paddingClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleClick = (e) => {
    if (clickable && onClick) {
      onClick(e);
    }
  };

  return (
    <div className={combinedClasses} onClick={handleClick} {...props}>
      {children}
    </div>
  );
};

const CardHeader = ({ children, className = "", ...props }) => {
  return (
    <div className={`card-header ${className}`} {...props}>
      {children}
    </div>
  );
};

const CardBody = ({ children, className = "", ...props }) => {
  return (
    <div className={`card-body ${className}`} {...props}>
      {children}
    </div>
  );
};

const CardFooter = ({ children, className = "", ...props }) => {
  return (
    <div className={`card-footer ${className}`} {...props}>
      {children}
    </div>
  );
};

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;

export default Card;
