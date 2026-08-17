import React from "react";
import { Sparkles, Info } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

export default function ShapAnalysis({ shapValues, sampleData }) {
  // If shapValues is null, undefined or empty
  const isAvailable =
    shapValues &&
    Array.isArray(shapValues) &&
    shapValues.length > 0 &&
    sampleData &&
    Array.isArray(sampleData) &&
    sampleData.length > 0;

  let shapChartData = [];

  if (isAvailable) {
    try {
      // Get feature names from first row of sampleData
      const featureNames = Object.keys(sampleData[0]);
      const numSamples = shapValues.length;
      const numFeatures = featureNames.length;

      // Calculate mean absolute SHAP value per feature across samples
      const meanAbsShap = new Array(numFeatures).fill(0);

      shapValues.forEach((sampleRow) => {
        if (Array.isArray(sampleRow)) {
          sampleRow.forEach((val, fIdx) => {
            if (fIdx < numFeatures) {
              meanAbsShap[fIdx] += Math.abs(Number(val) || 0);
            }
          });
        }
      });

      shapChartData = featureNames
        .map((feat, idx) => ({
          feature: feat,
          meanShap: Number((meanAbsShap[idx] / numSamples).toFixed(4))
        }))
        .sort((a, b) => b.meanShap - a.meanShap)
        .slice(0, 10);
    } catch (e) {
      console.warn("SHAP chart data preparation error:", e);
    }
  }

  return (
    <section className="glass-panel" style={{ padding: "24px", marginBottom: "28px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
        <Sparkles size={20} color="var(--primary-light)" /> Model Explainability (SHAP)
      </h2>

      {!isAvailable || shapChartData.length === 0 ? (
        <div style={{
          padding: "20px",
          background: "rgba(15, 23, 42, 0.5)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          color: "var(--text-muted)",
          fontSize: "14px"
        }}>
          <Info size={18} color="var(--text-dim)" />
          <span>SHAP explanation unavailable for this analysis.</span>
        </div>
      ) : (
        <div>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "16px" }}>
            Mean Absolute SHAP Value (Impact on Model Output Magnitude)
          </p>

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={shapChartData}
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <XAxis type="number" stroke="#94a3b8" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="feature"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  width={80}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    color: "#f8fafc"
                  }}
                  formatter={(value) => [`${value}`, "mean(|SHAP value|)"]}
                />
                <Bar dataKey="meanShap" radius={[0, 4, 4, 0]}>
                  {shapChartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={`hsl(${160 + index * 10}, 75%, 55%)`}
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
