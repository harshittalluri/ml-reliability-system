import React from "react";
import { Database, FileSpreadsheet, Target, Layers } from "lucide-react";

export default function DatasetIntelligence({ filename, datasetType, problemType, targetColumn }) {
  const formatText = (text) => {
    if (!text) return "N/A";
    return text
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <section id="section-dataset" className="cmd-card" style={{ padding: "24px", marginBottom: "32px" }}>
      <div className="cmd-section-label" style={{ marginBottom: "16px" }}>
        DATASET INTELLIGENCE
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
        gap: "16px"
      }}>
        {/* DATASET */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "16px"
        }}>
          <div className="cmd-section-label" style={{ fontSize: "10px", marginBottom: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
            <FileSpreadsheet size={13} color="var(--accent-cyan)" /> DATASET
          </div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-main)", wordBreak: "break-all" }}>
            {filename || "N/A"}
          </div>
        </div>

        {/* TYPE */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "16px"
        }}>
          <div className="cmd-section-label" style={{ fontSize: "10px", marginBottom: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
            <Layers size={13} color="var(--accent-violet-light)" /> TYPE
          </div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-main)" }}>
            {formatText(datasetType)}
          </div>
        </div>

        {/* PROBLEM */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "16px"
        }}>
          <div className="cmd-section-label" style={{ fontSize: "10px", marginBottom: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
            <Database size={13} color="var(--accent-cyan)" /> PROBLEM
          </div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-main)" }}>
            {formatText(problemType)}
          </div>
        </div>

        {/* TARGET */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-sm)",
          padding: "16px"
        }}>
          <div className="cmd-section-label" style={{ fontSize: "10px", marginBottom: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
            <Target size={13} color="var(--status-emerald)" /> TARGET
          </div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-main)" }}>
            <span className="cmd-pill cmd-pill-violet" style={{ fontSize: "12px" }}>
              {targetColumn || "N/A"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
