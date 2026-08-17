import React from "react";
import { CheckCircle2, AlertTriangle, AlertOctagon } from "lucide-react";
import { safeArray, safeNumber } from "../utils/safeData";

export default function HealthStatus({ issues, risk, metrics, driftScore }) {
  const issuesList = safeArray(issues);
  const rawRisk = safeNumber(risk, 0);
  const pctRisk = rawRisk <= 1 ? rawRisk * 100 : rawRisk;
  const accuracy = safeNumber(metrics?.accuracy, 1);
  const pctAccuracy = accuracy <= 1 ? accuracy * 100 : accuracy;

  let state = "HEALTHY";
  let title = "✓ SYSTEM HEALTHY";
  let subtitle = "No critical reliability issues detected.";
  let pillClass = "cmd-pill-emerald";
  let color = "var(--status-emerald)";
  let bgClass = "var(--status-emerald-bg)";
  let borderColor = "rgba(16, 185, 129, 0.25)";
  let Icon = CheckCircle2;

  if (pctRisk >= 60 || issuesList.length >= 3 || pctAccuracy < 50) {
    state = "CRITICAL";
    title = "✕ CRITICAL RELIABILITY RISK";
    subtitle = "Immediate investigation recommended due to severe model or dataset performance risk.";
    pillClass = "cmd-pill-red";
    color = "var(--status-red)";
    bgClass = "var(--status-red-bg)";
    borderColor = "rgba(239, 68, 68, 0.25)";
    Icon = AlertOctagon;
  } else if (pctRisk >= 30 || issuesList.length > 0 || pctAccuracy < 75) {
    state = "WARNING";
    title = "⚠ RELIABILITY WARNING";
    subtitle = "Potential reliability issues require attention before deployment.";
    pillClass = "cmd-pill-amber";
    color = "var(--status-amber)";
    bgClass = "var(--status-amber-bg)";
    borderColor = "rgba(245, 158, 11, 0.25)";
    Icon = AlertTriangle;
  }

  return (
    <div style={{
      background: bgClass,
      border: `1px solid ${borderColor}`,
      borderRadius: "var(--radius-card)",
      padding: "20px 24px",
      marginBottom: "28px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "16px"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{
          background: `${color}20`,
          padding: "12px",
          borderRadius: "50%",
          color: color,
          display: "flex"
        }}>
          <Icon size={24} />
        </div>
        <div>
          <div style={{ fontSize: "16px", fontWeight: "800", color: color, letterSpacing: "-0.01em" }}>
            {title}
          </div>
          <div style={{ fontSize: "13px", color: "var(--text-main)", marginTop: "2px" }}>
            {subtitle}
          </div>
        </div>
      </div>

      <div className={`cmd-pill ${pillClass}`} style={{ fontSize: "12px", padding: "6px 14px" }}>
        STATUS: {state}
      </div>
    </div>
  );
}
