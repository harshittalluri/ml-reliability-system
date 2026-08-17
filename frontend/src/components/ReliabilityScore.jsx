import React from "react";
import { ShieldCheck, ShieldAlert, AlertTriangle, Info } from "lucide-react";

export default function ReliabilityScore({ risk }) {
  if (risk === undefined || risk === null) return null;

  const rawRisk = Number(risk);
  const pctRisk = rawRisk <= 1 ? rawRisk * 100 : rawRisk;
  const reliabilityScore = Math.max(0, Math.min(100, 100 - pctRisk));

  let riskCategory = "LOW RISK";
  let pillClass = "cmd-pill-emerald";
  let color = "var(--status-emerald)";
  let Icon = ShieldCheck;
  let summaryText = "System currently shows low reliability risk.";

  if (pctRisk >= 60) {
    riskCategory = "HIGH RISK";
    pillClass = "cmd-pill-red";
    color = "var(--status-red)";
    Icon = ShieldAlert;
    summaryText = "Critical reliability risk detected. Action recommended.";
  } else if (pctRisk >= 30) {
    riskCategory = "MEDIUM RISK";
    pillClass = "cmd-pill-amber";
    color = "var(--status-amber)";
    Icon = AlertTriangle;
    summaryText = "Moderate reliability risk detected. Review suggested actions.";
  }

  // Radial SVG ring math
  const radius = 54;
  const strokeWidth = 8;
  const normalizedRadius = radius - strokeWidth * 0.5;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (reliabilityScore / 100) * circumference;

  return (
    <section className="cmd-card" style={{ padding: "28px", marginBottom: "32px" }}>
      <div className="cmd-section-label" style={{ marginBottom: "20px" }}>
        RELIABILITY OVERVIEW
      </div>

      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "28px",
        background: "var(--bg-input)",
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-sm)",
        padding: "24px 32px"
      }}>
        {/* Radial Gauge */}
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <div style={{ position: "relative", width: "120px", height: "120px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg height="120" width="120" style={{ transform: "rotate(-90deg)" }}>
              <circle
                stroke="rgba(255, 255, 255, 0.06)"
                fill="transparent"
                strokeWidth={strokeWidth}
                r={normalizedRadius}
                cx="60"
                cy="60"
              />
              <circle
                stroke={color}
                fill="transparent"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference + " " + circumference}
                style={{ strokeDashoffset, transition: "stroke-dashoffset 0.8s ease" }}
                strokeLinecap="round"
                r={normalizedRadius}
                cx="60"
                cy="60"
              />
            </svg>

            <div style={{ position: "absolute", textAlign: "center" }}>
              <div style={{ fontSize: "28px", fontWeight: "800", color: "var(--text-main)", lineHeight: 1 }}>
                {Math.round(reliabilityScore)}%
              </div>
              <div style={{ fontSize: "9px", color: "var(--text-dim)", marginTop: "2px", fontWeight: "700", letterSpacing: "0.08em" }}>
                RELIABILITY
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "4px" }}>
              Calculated Reliability Rating
            </div>
            <div style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-main)" }}>
              Reliability Score: {Math.round(reliabilityScore)}%
            </div>
            <p style={{ fontSize: "13px", color: color, marginTop: "4px", fontWeight: "600" }}>
              {summaryText}
            </p>
          </div>
        </div>

        {/* Risk Pill & Risk Score Detail */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px" }}>
          <div className={`cmd-pill ${pillClass}`} style={{ fontSize: "13px", padding: "6px 14px" }}>
            <Icon size={14} /> {riskCategory}
          </div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "6px" }}>
            <Info size={14} color="var(--text-dim)" />
            RISK SCORE: <strong style={{ color: "var(--text-main)" }}>{pctRisk.toFixed(1)}%</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
