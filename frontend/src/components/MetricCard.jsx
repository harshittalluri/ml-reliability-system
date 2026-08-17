import React from "react";

export default function MetricCard({ label, value, icon: Icon, color }) {
  const formatPercent = (val) => {
    if (val === undefined || val === null || val === "" || isNaN(Number(val))) {
      return "N/A";
    }
    const num = Number(val);
    const pct = num <= 1 ? num * 100 : num;
    return `${pct.toFixed(2)}%`;
  };

  const getPercentNum = (val) => {
    if (val === undefined || val === null || val === "" || isNaN(Number(val))) {
      return 0;
    }
    const num = Number(val);
    return num <= 1 ? num * 100 : num;
  };

  const pct = getPercentNum(value);

  return (
    <div style={{
      background: "var(--bg-input)",
      border: "1px solid var(--border-card)",
      borderRadius: "var(--radius-sm)",
      padding: "20px 22px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      minHeight: "135px",
      height: "100%"
    }}>
      {/* Label and Icon Header */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <div style={{
            fontSize: "11px",
            fontFamily: "var(--font-heading)",
            fontWeight: "700",
            color: "var(--text-muted)",
            letterSpacing: "0.08em",
            textTransform: "uppercase"
          }}>
            {label}
          </div>
          {Icon && (
            <div style={{
              background: `${color}18`,
              padding: "6px",
              borderRadius: "6px",
              color: color,
              display: "flex",
              flexShrink: 0
            }}>
              <Icon size={15} />
            </div>
          )}
        </div>

        {/* Large Percentage Value BELOW label */}
        <div style={{
          fontSize: "28px",
          fontWeight: "800",
          color: "var(--text-main)",
          lineHeight: "1.1",
          marginBottom: "12px",
          letterSpacing: "-0.02em"
        }}>
          {formatPercent(value)}
        </div>
      </div>

      {/* Micro Progress Bar */}
      <div style={{
        height: "5px",
        width: "100%",
        background: "rgba(255, 255, 255, 0.06)",
        borderRadius: "3px",
        overflow: "hidden"
      }}>
        <div style={{
          height: "100%",
          width: `${Math.min(100, Math.max(0, pct))}%`,
          background: color,
          borderRadius: "3px",
          transition: "width 0.6s cubic-bezier(0.16, 1, 0.3, 1)"
        }} />
      </div>
    </div>
  );
}
