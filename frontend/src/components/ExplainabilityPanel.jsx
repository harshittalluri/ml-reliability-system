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
import { safeArray } from "../utils/safeData";

export default function ExplainabilityPanel({ shapValues, sampleData }) {
  const safeShap = safeArray(shapValues);
  const safeSamples = safeArray(sampleData);

  const isAvailable =
    safeShap.length > 0 &&
    safeSamples.length > 0 &&
    safeSamples[0] &&
    typeof safeSamples[0] === "object";

  let shapChartData = [];

  if (isAvailable) {
    try {
      const featureNames = Object.keys(safeSamples[0]);
      const numSamples = safeShap.length;
      const numFeatures = featureNames.length;

      const meanAbsShap = new Array(numFeatures).fill(0);

      safeShap.forEach((sampleRow) => {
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
        .slice(0, 12);
    } catch (e) {
      console.warn("SHAP visualization error:", e);
    }
  }

  return (
    <section id="section-explainability" className="cmd-card" style={{ padding: "24px", marginBottom: "32px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <div>
          <div className="cmd-section-label" style={{ marginBottom: "2px" }}>
            SHAP ANALYSIS & EXPLAINABILITY
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            SHAP values show how individual features contribute to model predictions.
          </p>
        </div>
        <div className="cmd-pill cmd-pill-violet" style={{ fontSize: "10px" }}>
          SHAP
        </div>
      </div>

      {!isAvailable || shapChartData.length === 0 ? (
        <div style={{
          padding: "20px",
          background: "var(--bg-input)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          color: "var(--text-secondary)"
        }}>
          <Info size={18} color="var(--text-dim)" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>
              SHAP visualization is currently unavailable for this model.
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-dim)", marginTop: "2px" }}>
              The rest of the reliability dashboard will continue operating normally.
            </div>
          </div>
        </div>
      ) : (
        <div>
          <p style={{ fontSize: "11px", color: "var(--accent-cyan-light)", marginBottom: "16px" }}>
            Mean Absolute SHAP Value | impact magnitude on predictions across evaluated samples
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
                  formatter={(value) => [`${value}`, "mean(|SHAP value|)"]}
                />
                <Bar dataKey="meanShap" radius={[0, 4, 4, 0]}>
                  {shapChartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={`hsl(${170 + index * 8}, 75%, 52%)`}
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
