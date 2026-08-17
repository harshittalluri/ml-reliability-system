import React from "react";
import { Activity, AlertTriangle, CheckCircle } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell
} from "recharts";

export default function DriftAnalysis({ driftScore, driftFeatures, driftScores }) {
  const rawScore = Number(driftScore || 0);
  const pctScore = rawScore <= 1 ? rawScore * 100 : rawScore;
  const featuresList = driftFeatures || [];

  // Prepare chart data from drift_scores if available
  const chartData = [];
  if (driftScores && typeof driftScores === "object") {
    Object.keys(driftScores).forEach((feat) => {
      const pval = Number(driftScores[feat]);
      if (!isNaN(pval)) {
        chartData.push({
          feature: feat,
          pValue: Number(pval.toFixed(4)),
          isDrift: pval < 0.05
        });
      }
    });
  }

  // Sort chart data ascending by p-value
  chartData.sort((a, b) => a.pValue - b.pValue);

  return (
    <section className="glass-panel" style={{ padding: "24px", marginBottom: "28px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
        <Activity size={20} color="var(--primary-light)" /> Dataset Drift Analysis
      </h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: "20px",
        marginBottom: "24px"
      }}>
        {/* Drift Score Card */}
        <div style={{
          background: "rgba(15, 23, 42, 0.6)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <div style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "6px" }}>
            Overall Dataset Drift Score
          </div>
          <div style={{ fontSize: "32px", fontWeight: "800", color: pctScore > 0 ? "var(--warning)" : "var(--success)" }}>
            {pctScore.toFixed(2)}%
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-dim)", marginTop: "6px" }}>
            Proportion of features with statistically significant Kolmogorov-Smirnov distribution shift
          </p>
        </div>

        {/* Drifted Features List */}
        <div style={{
          background: "rgba(15, 23, 42, 0.6)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <div style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "10px" }}>
            Drifted Features (p &lt; 0.05)
          </div>

          {featuresList.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--success)", fontSize: "14px", marginTop: "10px" }}>
              <CheckCircle size={18} />
              <span>No significant drift detected.</span>
            </div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
              {featuresList.map((feat, idx) => (
                <span key={idx} className="badge badge-warning" style={{ fontSize: "13px" }}>
                  <AlertTriangle size={12} /> {feat}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Feature p-value Distribution Chart */}
      {chartData.length > 0 && (
        <div style={{
          background: "rgba(15, 23, 42, 0.4)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-main)", marginBottom: "4px" }}>
            Kolmogorov-Smirnov p-Value per Feature
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "16px" }}>
            Dashed red line indicates p = 0.05 threshold. Features below line indicate significant drift.
          </p>

          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 25 }}>
                <XAxis
                  dataKey="feature"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                />
                <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 1]} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    color: "#f8fafc"
                  }}
                  formatter={(value) => [`p-value: ${value}`, "KS Test"]}
                />
                <ReferenceLine y={0.05} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "p = 0.05", fill: "#ef4444", fontSize: 11, position: "right" }} />
                <Bar dataKey="pValue" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.isDrift ? "#ef4444" : "#6366f1"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
}
