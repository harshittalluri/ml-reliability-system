import React from "react";
import { TrendingUp, Info } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";
import { safeObject } from "../utils/safeData";

export default function FeatureIntelligence({ topFeatures }) {
  const topObj = safeObject(topFeatures);
  const keys = Object.keys(topObj);

  if (keys.length === 0) {
    return (
      <section id="section-importance" className="cmd-card" style={{ padding: "24px", marginBottom: "32px" }}>
        <div className="cmd-section-label" style={{ marginBottom: "12px" }}>
          FEATURE INTELLIGENCE
        </div>
        <div style={{ padding: "20px", background: "var(--bg-input)", borderRadius: "var(--radius-sm)", color: "var(--text-dim)", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px" }}>
          <Info size={16} />
          <span>No feature importance data available.</span>
        </div>
      </section>
    );
  }

  // Convert top_features object to sorted array descending
  const data = keys
    .map((feat) => {
      const rawVal = Number(topObj[feat]);
      const pct = rawVal <= 1 ? rawVal * 100 : rawVal;
      return {
        feature: feat,
        importance: Number(pct.toFixed(2)),
        raw: rawVal
      };
    })
    .sort((a, b) => b.importance - a.importance);

  return (
    <section id="section-importance" className="cmd-card" style={{ padding: "24px", marginBottom: "32px" }}>
      <div style={{ marginBottom: "18px" }}>
        <div className="cmd-section-label" style={{ marginBottom: "2px" }}>
          FEATURE INTELLIGENCE ({data.length} FEATURES)
        </div>
        <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
          Most influential features identified by the trained model.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px", alignItems: "center" }}>
        {/* Horizontal Bar Chart */}
        <div style={{ width: "100%", height: Math.max(260, data.length * 28) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={data}
              margin={{ top: 5, right: 30, left: 35, bottom: 5 }}
            >
              <XAxis type="number" stroke="#94a3b8" fontSize={11} unit="%" />
              <YAxis
                type="category"
                dataKey="feature"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                width={75}
              />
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
                formatter={(value) => [`${value}%`, "Importance"]}
              />
              <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={`hsl(${240 + index * 6}, 85%, 65%)`}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Feature Rank Table */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "16px",
          maxHeight: "360px",
          overflowY: "auto"
        }}>
          <div className="cmd-section-label" style={{ fontSize: "10px", marginBottom: "12px" }}>
            RELATIVE IMPORTANCE BREAKDOWN
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {data.map((item, idx) => (
              <div key={item.feature} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "13px", color: "var(--text-main)", fontWeight: "500" }}>
                  <span style={{ color: "var(--text-dim)", width: "24px", display: "inline-block", fontSize: "11px" }}>
                    #{idx + 1}
                  </span>{" "}
                  {item.feature}
                </span>
                <span style={{ fontSize: "13px", fontWeight: "700", color: "var(--accent-cyan-light)" }}>
                  {item.importance.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
