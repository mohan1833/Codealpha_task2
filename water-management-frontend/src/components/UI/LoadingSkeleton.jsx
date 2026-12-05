import React from "react";

export function SkeletonBox({ width = "100%", height = "20px", borderRadius = "8px", style = {} }) {
  return (
    <div
      className="skeleton-pulse"
      style={{
        width,
        height,
        borderRadius,
        ...style
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="glass-card" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
      <SkeletonBox width="40%" height="24px" />
      <SkeletonBox width="80%" height="16px" />
      <div style={{ marginTop: "0.5rem" }}>
        <SkeletonBox width="100%" height="40px" />
      </div>
    </div>
  );
}

export function SkeletonStatCard() {
  return (
    <div className="glass-card" style={{ padding: "1.25rem", display: "flex", alignItems: "center", gap: "1rem" }}>
      <SkeletonBox width="48px" height="48px" borderRadius="12px" />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <SkeletonBox width="60%" height="14px" />
        <SkeletonBox width="40%" height="24px" />
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="glass-card" style={{ padding: "1.5rem", width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <SkeletonBox width="30%" height="28px" />
        <SkeletonBox width="20%" height="36px" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} style={{ display: "flex", gap: "1rem" }}>
            {Array.from({ length: cols }).map((_, cIdx) => (
              <SkeletonBox key={cIdx} width={`${100 / cols}%`} height="20px" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default SkeletonCard;
