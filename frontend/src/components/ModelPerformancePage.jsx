import React from "react";
import { CheckCircle2, Crosshair, RefreshCw, Zap } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";
import { safeNumber } from "../utils/safeData";
import MetricCard from "./MetricCard";

export default function ModelPerformancePage({ metrics }) {
  if (!metrics) return null;

  const metricCards = [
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

  // Chart dataset with percentage values
  const chartData = metricCards.map((item) => {
    const rawVal = safeNumber(item.value, 0);
    const pct = rawVal <= 1 ? rawVal * 100 : rawVal;
    return {
      metric: item.label === "F1 SCORE" ? "F1 Score" : item.label.charAt(0) + item.label.slice(1).toLowerCase(),
      score: Number(pct.toFixed(2)),
      color: item.color
    };
  });

  return (
    <section id="section-performance" className="cmd-card" style={{ padding: "24px", marginBottom: "32px" }}>
      <div className="cmd-section-label" style={{ marginBottom: "16px" }}>
        MODEL PERFORMANCE
      </div>

      {/* 2x2 or 4-Card Responsive Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
        gap: "18px",
        marginBottom: "24px"
      }}>
        {metricCards.map((m) => (
          <MetricCard
            key={m.key}
            label={m.label}
            value={m.value}
            icon={m.icon}
            color={m.color}
          />
        ))}
      </div>

      {/* Comparative Performance Chart */}
      <div style={{
        background: "var(--bg-input)",
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-sm)",
        padding: "20px"
      }}>
        <div style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)", marginBottom: "2px" }}>
          Comparative Performance Chart
        </div>
        <p style={{ fontSize: "11px", color: "var(--text-dim)", marginBottom: "16px" }}>
          Side-by-side metric percentage evaluation on test dataset
        </p>

        <div style={{ width: "100%", height: 230 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 10, bottom: 5 }}
            >
              <XAxis dataKey="metric" stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} unit="%" tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0d1420",
                  borderColor: "rgba(255, 255, 255, 0.15)",
                  borderRadius: "8px",
                  padding: "10px 14px",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.6)"
                }}
                labelStyle={{
                  color: "#ffffff",
                  fontSize: "13px",
                  fontWeight: "700",
                  marginBottom: "4px"
                }}
                itemStyle={{
                  color: "#f8fafc",
                  fontSize: "12px",
                  fontWeight: "600"
                }}
                formatter={(value) => [`Metric Value: ${value}%`, "Score"]}
              />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
