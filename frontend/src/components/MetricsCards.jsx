import React from "react";
import { BarChart3, CheckCircle2, Crosshair, RefreshCw, Zap } from "lucide-react";

export default function MetricsCards({ metrics }) {
  if (!metrics) return null;

  const formatPercent = (val) => {
    if (val === undefined || val === null || isNaN(val)) return "N/A";
    const num = Number(val);
    const pct = num <= 1 ? num * 100 : num;
    return `${pct.toFixed(2)}%`;
  };

  const getPercentNum = (val) => {
    if (val === undefined || val === null || isNaN(val)) return 0;
    const num = Number(val);
    return num <= 1 ? num * 100 : num;
  };

  const metricItems = [
    {
      key: "accuracy",
      label: "Accuracy",
      val: metrics.accuracy,
      icon: CheckCircle2,
      color: "#10b981",
      desc: "Overall correct prediction rate"
    },
    {
      key: "precision",
      label: "Precision",
      val: metrics.precision,
      icon: Crosshair,
      color: "#6366f1",
      desc: "Positive predictive value"
    },
    {
      key: "recall",
      label: "Recall",
      val: metrics.recall,
      icon: RefreshCw,
      color: "#06b6d4",
      desc: "Sensitivity / true positive rate"
    },
    {
      key: "f1_score",
      label: "F1 Score",
      val: metrics.f1_score,
      icon: Zap,
      color: "#f59e0b",
      desc: "Harmonic mean of precision & recall"
    }
  ];

  return (
    <section className="glass-panel" style={{ padding: "24px", marginBottom: "28px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
        <BarChart3 size={20} color="var(--primary)" /> Model Performance
      </h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "18px"
      }}>
        {metricItems.map((m) => {
          const Icon = m.icon;
          const pct = getPercentNum(m.val);

          return (
            <div
              key={m.key}
              style={{
                background: "rgba(15, 23, 42, 0.6)",
                border: "1px solid var(--border-card)",
                borderRadius: "var(--radius-sm)",
                padding: "20px",
                position: "relative",
                overflow: "hidden"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <span style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-muted)" }}>
                  {m.label}
                </span>
                <div style={{
                  background: `${m.color}18`,
                  padding: "8px",
                  borderRadius: "8px",
                  color: m.color
                }}>
                  <Icon size={18} />
                </div>
              </div>

              <div style={{ fontSize: "28px", fontWeight: "800", color: "var(--text-main)", marginBottom: "10px" }}>
                {formatPercent(m.val)}
              </div>

              {/* Progress bar */}
              <div style={{
                height: "6px",
                width: "100%",
                background: "rgba(255, 255, 255, 0.08)",
                borderRadius: "3px",
                overflow: "hidden"
              }}>
                <div style={{
                  height: "100%",
                  width: `${Math.min(100, Math.max(0, pct))}%`,
                  background: m.color,
                  borderRadius: "3px",
                  transition: "width 0.6s cubic-bezier(0.16, 1, 0.3, 1)"
                }} />
              </div>

              <p style={{ fontSize: "12px", color: "var(--text-dim)", marginTop: "8px" }}>
                {m.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
