import React from "react";
import { ShieldCheck, CheckCircle2, ShieldAlert, Activity } from "lucide-react";
import { safeNumber, safePercentage } from "../utils/safeData";

export default function KpiOverview({ risk, metrics, driftScore }) {
  const rawRisk = safeNumber(risk, 0);
  const pctRisk = rawRisk <= 1 ? rawRisk * 100 : rawRisk;
  const reliabilityScore = Math.max(0, Math.min(100, 100 - pctRisk));

  const accuracy = metrics?.accuracy;
  const rawAccuracy = safeNumber(accuracy, 0);
  const pctAccuracy = rawAccuracy <= 1 ? rawAccuracy * 100 : rawAccuracy;

  const rawDrift = safeNumber(driftScore, 0);
  const pctDrift = rawDrift <= 1 ? rawDrift * 100 : rawDrift;

  // Status badges
  const relTag = reliabilityScore >= 70 ? "GOOD" : reliabilityScore >= 40 ? "MODERATE" : "POOR";
  const relColor = reliabilityScore >= 70 ? "var(--status-emerald)" : reliabilityScore >= 40 ? "var(--status-amber)" : "var(--status-red)";

  const accTag = pctAccuracy >= 85 ? "STRONG" : pctAccuracy >= 65 ? "FAIR" : "POOR";
  const accColor = pctAccuracy >= 85 ? "var(--status-emerald)" : pctAccuracy >= 65 ? "var(--status-amber)" : "var(--status-red)";

  const riskTag = pctRisk < 30 ? "LOW" : pctRisk < 60 ? "MEDIUM" : "HIGH";
  const riskColor = pctRisk < 30 ? "var(--status-emerald)" : pctRisk < 60 ? "var(--status-amber)" : "var(--status-red)";

  const driftTag = pctDrift < 10 ? "LOW" : pctDrift < 25 ? "MODERATE" : "HIGH";
  const driftColor = pctDrift < 10 ? "var(--status-emerald)" : pctDrift < 25 ? "var(--status-amber)" : "var(--status-red)";

  const kpiItems = [
    {
      label: "RELIABILITY SCORE",
      value: `${Math.round(reliabilityScore)}%`,
      badge: relTag,
      color: relColor,
      icon: ShieldCheck,
      desc: "Derived from model risk & metrics"
    },
    {
      label: "MODEL ACCURACY",
      value: safePercentage(accuracy),
      badge: accTag,
      color: accColor,
      icon: CheckCircle2,
      desc: "Evaluated on test dataset"
    },
    {
      label: "FAILURE RISK",
      value: `${pctRisk.toFixed(1)}%`,
      badge: riskTag,
      color: riskColor,
      icon: ShieldAlert,
      desc: "Calculated failure probability"
    },
    {
      label: "DATASET DRIFT",
      value: `${pctDrift.toFixed(1)}%`,
      badge: driftTag,
      color: driftColor,
      icon: Activity,
      desc: "Distribution shift score"
    }
  ];

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "18px",
      marginBottom: "32px"
    }}>
      {kpiItems.map((item) => {
        const Icon = item.icon;

        return (
          <div key={item.label} className="cmd-card" style={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <span className="cmd-section-label" style={{ fontSize: "10px", margin: 0 }}>
                {item.label}
              </span>
              <div style={{
                background: `${item.color}18`,
                padding: "6px",
                borderRadius: "6px",
                color: item.color,
                display: "flex"
              }}>
                <Icon size={16} />
              </div>
            </div>

            <div style={{ fontSize: "28px", fontWeight: "800", color: "var(--text-main)", lineHeight: 1, marginBottom: "10px" }}>
              {item.value}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "11px", color: "var(--text-dim)" }}>
                {item.desc}
              </span>
              <span className="cmd-pill" style={{ background: `${item.color}15`, color: item.color, border: `1px solid ${item.color}30`, fontSize: "10px" }}>
                {item.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
