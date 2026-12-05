import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaChevronRight, FaHome } from "react-icons/fa";

function Breadcrumbs() {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter((x) => x);

  if (pathnames.length === 0) {
    return (
      <nav style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>
        <FaHome /> <span>Home</span>
      </nav>
    );
  }

  const formatBreadcrumb = (str) => {
    return str
      .replace(/-/g, " ")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <nav style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>
      <Link to="/" style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "var(--text-dim)" }}>
        <FaHome /> <span>Portal</span>
      </Link>

      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join("/")}`;
        const isLast = index === pathnames.length - 1;

        return (
          <React.Fragment key={routeTo}>
            <FaChevronRight style={{ fontSize: "0.7rem", opacity: 0.5 }} />
            {isLast ? (
              <span style={{ color: "var(--primary)", fontWeight: "600" }}>{formatBreadcrumb(name)}</span>
            ) : (
              <Link to={routeTo} style={{ color: "var(--text-muted)" }}>
                {formatBreadcrumb(name)}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default Breadcrumbs;
