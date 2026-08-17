import React from "react";
import { CheckCircle2, Activity } from "lucide-react";

export default function DatasetHealthPanel({ results }) {
  if (!results) return null;

  const checks = [
    { label: "Target detected", ok: Boolean(results.target_column) },
    { label: "Problem type detected", ok: Boolean(results.problem_type) },
    { label: "Dataset type detected", ok: Boolean(results.dataset_type) },
    { label: "Drift monitoring", ok: results.drift_score !== undefined && results.drift_score !== null },
    { label: "Feature analysis", ok: Boolean(results.top_features && Object.keys(results.top_features).length > 0) }
  ];

  return (
    <section className="cmd-card" style={{ padding: "24px", marginBottom: "32px" }}>
      <div className="cmd-section-label" style={{ marginBottom: "16px", display: "flex", alignItems: "center", gap: "6px" }}>
        <Activity size={14} color="var(--accent-cyan)" /> DATASET HEALTH
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "12px"
      }}>
        {checks.map((check, idx) => (
          <div
            key={idx}
            style={{
              background: "var(--bg-input)",
              border: "1px solid var(--border-card)",
              borderRadius: "var(--radius-sm)",
              padding: "12px 14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: "500" }}>
              {check.label}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "4px", color: check.ok ? "var(--status-emerald)" : "var(--text-dim)", fontWeight: "700", fontSize: "13px" }}>
              <CheckCircle2 size={16} />
              <span>{check.ok ? "✓" : "—"}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
