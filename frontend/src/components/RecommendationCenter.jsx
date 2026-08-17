import React from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { safeArray } from "../utils/safeData";

export default function RecommendationCenter({ recommendations }) {
  const recsList = safeArray(recommendations);

  return (
    <div className="cmd-card" style={{ padding: "24px" }}>
      <div className="cmd-section-label" style={{ marginBottom: "16px" }}>
        RECOMMENDED ACTIONS ({recsList.length})
      </div>

      {recsList.length === 0 ? (
        <div style={{
          padding: "20px",
          background: "rgba(148, 163, 184, 0.05)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          color: "var(--text-secondary)"
        }}>
          <CheckCircle2 size={20} color="var(--status-emerald)" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>✓ NO RECOMMENDATIONS NEEDED</div>
            <div style={{ fontSize: "12px", color: "var(--text-dim)", marginTop: "2px" }}>
              No recommendations needed.
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {recsList.map((recItem, idx) => (
            <div
              key={idx}
              style={{
                padding: "14px 16px",
                background: "rgba(6, 182, 212, 0.06)",
                border: "1px solid rgba(6, 182, 212, 0.2)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px"
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                <span style={{
                  fontSize: "12px",
                  fontWeight: "800",
                  color: "var(--accent-cyan)",
                  background: "rgba(6, 182, 212, 0.15)",
                  padding: "3px 8px",
                  borderRadius: "4px",
                  lineHeight: 1,
                  marginTop: "2px"
                }}>
                  {idx + 1}
                </span>
                <span style={{ fontSize: "13px", color: "#cff4fc", fontWeight: "500" }}>{recItem}</span>
              </div>
              <ArrowRight size={15} color="var(--accent-cyan)" style={{ flexShrink: 0 }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
