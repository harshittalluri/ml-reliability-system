import React from "react";
import { Activity, AlertTriangle, CheckCircle2, Info } from "lucide-react";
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
import { safeArray, safeNumber, safeObject } from "../utils/safeData";

export default function DriftMonitor({ driftScore, driftFeatures, driftScores }) {
  const rawScore = safeNumber(driftScore, 0);
  const pctScore = rawScore <= 1 ? rawScore * 100 : rawScore;
  const featuresList = safeArray(driftFeatures);
  const scoresObj = safeObject(driftScores);

  const statusTag = pctScore < 10 ? "LOW" : pctScore < 25 ? "WARNING" : "CRITICAL";
  const statusClass = pctScore < 10 ? "cmd-pill-emerald" : pctScore < 25 ? "cmd-pill-amber" : "cmd-pill-red";

  // Prepare chart data from drift_scores if available
  const chartData = [];
  Object.keys(scoresObj).forEach((feat) => {
    const pval = Number(scoresObj[feat]);
    if (!isNaN(pval)) {
      chartData.push({
        feature: feat,
        pValue: Number(pval.toFixed(4)),
        isDrift: pval < 0.05
      });
    }
  });

  // Sort chart data ascending by p-value
  chartData.sort((a, b) => a.pValue - b.pValue);

  return (
    <section id="section-drift" className="cmd-card" style={{ padding: "24px", marginBottom: "32px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <div className="cmd-section-label" style={{ marginBottom: "2px" }}>
            DATASET DRIFT MONITOR
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            Distribution stability between training and evaluation data (Kolmogorov-Smirnov Test).
          </p>
        </div>
        <div className={`cmd-pill ${statusClass}`} style={{ fontSize: "11px" }}>
          DRIFT STATUS: {statusTag}
        </div>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: "18px",
        marginBottom: "24px"
      }}>
        {/* Drift Score Indicator */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <div className="cmd-section-label" style={{ fontSize: "10px", marginBottom: "4px" }}>
            DRIFT SCORE
          </div>
          <div style={{ fontSize: "30px", fontWeight: "800", color: pctScore > 0 ? "var(--status-amber)" : "var(--status-emerald)", lineHeight: 1, marginBottom: "10px" }}>
            {pctScore.toFixed(2)}%
          </div>

          <div style={{
            height: "5px",
            width: "100%",
            background: "rgba(255, 255, 255, 0.06)",
            borderRadius: "3px",
            overflow: "hidden"
          }}>
            <div style={{
              height: "100%",
              width: `${Math.min(100, Math.max(0, pctScore))}%`,
              background: pctScore > 0 ? "var(--status-amber)" : "var(--status-emerald)",
              borderRadius: "3px",
              transition: "width 0.6s ease"
            }} />
          </div>
        </div>

        {/* Drifted Features List */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <div className="cmd-section-label" style={{ fontSize: "10px", marginBottom: "10px" }}>
            DRIFTED FEATURES ({featuresList.length})
          </div>

          {featuresList.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--status-emerald)", fontSize: "13px", fontWeight: "500" }}>
              <CheckCircle2 size={16} />
              <span>✓ No significant dataset drift detected.</span>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {featuresList.map((feat, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#fef08a", fontWeight: "500" }}>
                  <span style={{ color: "var(--status-amber)", fontWeight: "800" }}>•</span>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Feature p-value Chart or Empty State */}
      <div style={{
        background: "var(--bg-input)",
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-sm)",
        padding: "20px"
      }}>
        <div style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)", marginBottom: "2px" }}>
          Kolmogorov-Smirnov p-Value per Feature
        </div>

        {chartData.length > 0 ? (
          <div>
            <p style={{ fontSize: "11px", color: "var(--accent-cyan-light)", marginBottom: "16px" }}>
              Lower p-value = stronger evidence of distribution change. Dashed red line represents p = 0.05 significance threshold.
            </p>

            <div style={{ width: "100%", height: 240 }}>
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
                    formatter={(value) => [`p-value: ${value}`, "KS Test"]}
                  />
                  <ReferenceLine y={0.05} stroke="#ef4444" strokeDasharray="3 3" label={{ value: "p = 0.05", fill: "#ef4444", fontSize: 10, position: "right" }} />
                  <Bar dataKey="pValue" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.isDrift ? "#ef4444" : "#8b5cf6"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div style={{ padding: "16px 0", color: "var(--text-dim)", fontSize: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Info size={14} />
            <span>No detailed drift scores available.</span>
          </div>
        )}
      </div>
    </section>
  );
}
