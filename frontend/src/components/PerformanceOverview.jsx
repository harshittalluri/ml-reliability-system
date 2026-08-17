import React from "react";
import { BarChart3, CheckCircle2, Crosshair, RefreshCw, Zap } from "lucide-react";
import MetricCard from "./MetricCard";

export default function PerformanceOverview({ metrics }) {
  if (!metrics) return null;

  const metricItems = [
    {
      key: "accuracy",
      label: "ACCURACY",
      value: metrics.accuracy,
      icon: CheckCircle2,
      color: "#10b981"
    },
    {
      key: "precision",
      label: "PRECISION",
      value: metrics.precision,
      icon: Crosshair,
      color: "#8b5cf6"
    },
    {
      key: "recall",
      label: "RECALL",
      value: metrics.recall,
      icon: RefreshCw,
      color: "#06b6d4"
    },
    {
      key: "f1_score",
      label: "F1 SCORE",
      value: metrics.f1_score,
      icon: Zap,
      color: "#f59e0b"
    }
  ];

  return (
    <section id="section-performance" className="cmd-card" style={{ padding: "24px", marginBottom: "32px" }}>
      <div className="cmd-section-label" style={{ marginBottom: "16px" }}>
        MODEL PERFORMANCE
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
        gap: "16px"
      }}>
        {metricItems.map((m) => (
          <MetricCard
            key={m.key}
            label={m.label}
            value={m.value}
            icon={m.icon}
            color={m.color}
          />
        ))}
      </div>
    </section>
  );
}
