import React from "react";
import { TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

export default function FeatureImportance({ topFeatures }) {
  if (!topFeatures || typeof topFeatures !== "object" || Object.keys(topFeatures).length === 0) {
    return null;
  }

  // Convert top_features object to sorted array descending
  const data = Object.keys(topFeatures)
    .map((feat) => {
      const rawVal = Number(topFeatures[feat]);
      const pct = rawVal <= 1 ? rawVal * 100 : rawVal;
      return {
        feature: feat,
        importance: Number(pct.toFixed(2)),
        raw: rawVal
      };
    })
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 10);

  return (
    <section id="section-importance" className="saas-card fade-in-up" style={{ padding: "24px", marginBottom: "32px" }}>
      <div style={{ marginBottom: "18px" }}>
        <h3 style={{ fontSize: "16px", fontWeight: "600", marginBottom: "4px", display: "flex", alignItems: "center", gap: "8px" }}>
          <TrendingUp size={18} color="var(--accent-cyan)" /> Feature Importance
        </h3>
        <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
          Most influential features identified by the trained model.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px", alignItems: "center" }}>
        {/* Recharts Bar Chart */}
        <div style={{ width: "100%", height: 280 }}>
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
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  borderRadius: "8px",
                  color: "#f8fafc",
                  fontSize: "12px"
                }}
                formatter={(value) => [`${value}%`, "Importance"]}
              />
              <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={`hsl(${220 + index * 10}, 80%, 62%)`}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Feature Rank Table */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "16px"
        }}>
          <div style={{ fontSize: "12px", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Relative Importance Breakdown
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {data.map((item, idx) => (
              <div key={item.feature} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "13px", color: "var(--text-primary)", fontWeight: "500" }}>
                  <span style={{ color: "var(--text-tertiary)", width: "22px", display: "inline-block", fontSize: "12px" }}>
                    #{idx + 1}
                  </span>{" "}
                  {item.feature}
                </span>
                <span style={{ fontSize: "13px", fontWeight: "700", color: "var(--accent-cyan)" }}>
                  {item.importance.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
