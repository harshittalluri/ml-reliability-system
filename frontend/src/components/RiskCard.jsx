import React from "react";
import { ShieldAlert, ShieldCheck, AlertTriangle } from "lucide-react";

export default function RiskCard({ risk }) {
  if (risk === undefined || risk === null) return null;

  const rawRisk = Number(risk);
  const pctRisk = rawRisk <= 1 ? rawRisk * 100 : rawRisk;

  let riskCategory = "Low Risk";
  let badgeClass = "badge-success";
  let color = "var(--success)";
  let Icon = ShieldCheck;

  if (pctRisk >= 60) {
    riskCategory = "High Risk";
    badgeClass = "badge-danger";
    color = "var(--danger)";
    Icon = ShieldAlert;
  } else if (pctRisk >= 30) {
    riskCategory = "Medium Risk";
    badgeClass = "badge-warning";
    color = "var(--warning)";
    Icon = AlertTriangle;
  }

  return (
    <section className="glass-panel" style={{ padding: "24px", marginBottom: "28px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
        <Icon size={20} color={color} /> Failure Risk Assessment
      </h2>

      <div style={{
        background: "rgba(15, 23, 42, 0.6)",
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-sm)",
        padding: "24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "20px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div style={{
            background: `${color}15`,
            border: `1px solid ${color}40`,
            padding: "16px",
            borderRadius: "50%",
            color: color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <Icon size={36} />
          </div>

          <div>
            <div style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "4px" }}>
              Calculated Reliability Risk Score
            </div>
            <div style={{ fontSize: "36px", fontWeight: "800", color: "var(--text-main)", lineHeight: 1 }}>
              {pctRisk.toFixed(1)}%
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
          <span className={`badge ${badgeClass}`} style={{ fontSize: "15px", padding: "6px 16px" }}>
            <Icon size={16} /> {riskCategory}
          </span>
          <span style={{ fontSize: "12px", color: "var(--text-dim)", maxWidth: "260px", textAlign: "right" }}>
            Based on metric imbalance, accuracy bounds & distribution stability
          </span>
        </div>
      </div>
    </section>
  );
}
