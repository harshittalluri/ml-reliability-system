import React from "react";
import { Database, FileSpreadsheet, Target, Layers } from "lucide-react";

export default function DatasetOverview({ filename, datasetType, problemType, targetColumn }) {
  const formatText = (text) => {
    if (!text) return "N/A";
    return text
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <section id="section-dataset" className="saas-card fade-in-up" style={{ padding: "24px", marginBottom: "32px" }}>
      <h3 style={{ fontSize: "16px", fontWeight: "600", marginBottom: "18px", display: "flex", alignItems: "center", gap: "8px" }}>
        <Database size={18} color="var(--primary-light)" /> Dataset Overview
      </h3>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
        gap: "16px"
      }}>
        {/* Dataset Filename */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "14px 16px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "12px", marginBottom: "4px" }}>
            <FileSpreadsheet size={14} color="var(--accent-cyan)" /> Dataset
          </div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-primary)", wordBreak: "break-all" }}>
            {filename || "N/A"}
          </div>
        </div>

        {/* Dataset Type */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "14px 16px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "12px", marginBottom: "4px" }}>
            <Layers size={14} color="var(--primary-light)" /> Dataset Type
          </div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-primary)" }}>
            {formatText(datasetType)}
          </div>
        </div>

        {/* Problem Type */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "14px 16px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "12px", marginBottom: "4px" }}>
            <Database size={14} color="#38bdf8" /> Problem Type
          </div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-primary)" }}>
            {formatText(problemType)}
          </div>
        </div>

        {/* Target Column */}
        <div style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          padding: "14px 16px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "12px", marginBottom: "4px" }}>
            <Target size={14} color="var(--status-success)" /> Target Column
          </div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-primary)" }}>
            <span className="status-pill status-info" style={{ fontSize: "13px" }}>
              {targetColumn || "N/A"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
