import React from "react";
import { Activity, AlertTriangle, CheckCircle2 } from "lucide-react";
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

export default function DriftMonitoring({ driftScore, driftFeatures, driftScores }) {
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
    <section id="section-drift" className="saas-card fade-in-up" style={{ padding: "24px", marginBottom: "32px" }}>
      <h3 style={{ fontSize: "16px", fontWeight: "600", marginBottom: "18px", display: "flex", alignItems: "center", gap: "8px" }}>
        <Activity size={18} color="var(--primary-light)" /> Dataset Drift Monitoring
      </h3>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: "18px",
        marginBottom: "24px"
      }}>
        {/* Drift Score Indicator */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "4px" }}>
            Overall Drift Score
          </div>
          <div style={{ fontSize: "32px", fontWeight: "800", color: pctScore > 0 ? "var(--status-warning)" : "var(--status-success)", lineHeight: 1 }}>
            {pctScore.toFixed(2)}%
          </div>
          <p style={{ fontSize: "11px", color: "var(--text-tertiary)", marginTop: "8px" }}>
            Proportion of features with statistically significant Kolmogorov-Smirnov distribution shift
          </p>
        </div>

        {/* Drifted Features Tags */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "10px" }}>
            Drifted Features (p &lt; 0.05)
          </div>

          {featuresList.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--status-success)", fontSize: "13px" }}>
              <CheckCircle2 size={16} />
              <span>No significant distribution drift detected.</span>
            </div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {featuresList.map((feat, idx) => (
                <span key={idx} className="status-pill status-warning" style={{ fontSize: "12px" }}>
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
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)", marginBottom: "2px" }}>
            Kolmogorov-Smirnov p-Value per Feature
          </div>
          <p style={{ fontSize: "11px", color: "var(--text-tertiary)", marginBottom: "16px" }}>
            Lower p-values indicate stronger evidence of distribution difference. Dashed red line represents p = 0.05 threshold.
          </p>

          <div style={{ width: "100%", height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 25 }}>
                <XAxis
                  dataKey="feature"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 1]} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    color: "#f8fafc",
                    fontSize: "12px"
                  }}
                  formatter={(value) => [`p-value: ${value}`, "KS Test"]}
                />
                <ReferenceLine y={0.05} stroke="#ef4444" strokeDasharray="3 3" label={{ value: "p = 0.05", fill: "#ef4444", fontSize: 10, position: "right" }} />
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
