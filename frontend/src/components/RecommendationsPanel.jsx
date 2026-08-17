import React from "react";
import { Lightbulb, CheckCircle2 } from "lucide-react";

export default function RecommendationsPanel({ recommendations }) {
  const recsList = recommendations || [];

  return (
    <div className="saas-card" style={{ padding: "24px" }}>
      <h3 style={{ fontSize: "16px", fontWeight: "600", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
        <Lightbulb size={18} color="var(--accent-cyan)" />
        Recommended Actions
      </h3>

      {recsList.length === 0 ? (
        <div style={{
          padding: "16px",
          background: "rgba(148, 163, 184, 0.08)",
          border: "1px solid rgba(148, 163, 184, 0.2)",
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          color: "var(--text-secondary)",
          fontSize: "13px"
        }}>
          <CheckCircle2 size={18} color="var(--status-success)" />
          <span>✓ No recommendations needed</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {recsList.map((rec, idx) => (
            <div
              key={idx}
              style={{
                padding: "12px 16px",
                background: "rgba(6, 182, 212, 0.08)",
                border: "1px solid rgba(6, 182, 212, 0.22)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                color: "#cff4fc",
                fontSize: "13px"
              }}
            >
              <Lightbulb size={16} color="var(--accent-cyan)" style={{ flexShrink: 0 }} />
              <span>{rec}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
