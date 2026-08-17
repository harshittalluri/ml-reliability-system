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

export default function Explainability({ shapValues, sampleData }) {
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
      const featureNames = Object.keys(sampleData[0]);
      const numSamples = shapValues.length;
      const numFeatures = featureNames.length;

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
      console.warn("SHAP calculation error:", e);
    }
  }

  return (
    <section id="section-explainability" className="saas-card fade-in-up" style={{ padding: "24px", marginBottom: "32px" }}>
      <h3 style={{ fontSize: "16px", fontWeight: "600", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
        <Sparkles size={18} color="var(--primary-light)" /> Model Explainability (SHAP)
      </h3>

      {!isAvailable || shapChartData.length === 0 ? (
        <div style={{
          padding: "20px",
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          color: "var(--text-secondary)",
          fontSize: "13px"
        }}>
          <Info size={18} color="var(--text-tertiary)" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: "600", color: "var(--text-primary)" }}>Explainability data unavailable</div>
            <div style={{ fontSize: "12px", color: "var(--text-tertiary)", marginTop: "2px" }}>
              SHAP analysis was not returned for this model or dataset.
            </div>
          </div>
        </div>
      ) : (
        <div>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "16px" }}>
            Mean Absolute SHAP Value (Impact on Model Prediction Magnitude)
          </p>

          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={shapChartData}
                margin={{ top: 5, right: 30, left: 35, bottom: 5 }}
              >
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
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
                  formatter={(value) => [`${value}`, "mean(|SHAP value|)"]}
                />
                <Bar dataKey="meanShap" radius={[0, 4, 4, 0]}>
                  {shapChartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={`hsl(${160 + index * 10}, 75%, 52%)`}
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
