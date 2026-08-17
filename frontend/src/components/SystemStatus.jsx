import React from "react";
import { Cpu } from "lucide-react";

export default function SystemStatus({ isHealthy }) {
  return (
    <footer style={{
      marginTop: "48px",
      paddingTop: "20px",
      borderTop: "1px solid var(--border-card)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "16px",
      fontSize: "12px",
      color: "var(--text-dim)"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <Cpu size={15} color="var(--accent-violet-light)" />
        <span>ML Reliability Center — ML model reliability analysis and observability dashboard.</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span className="cmd-section-label" style={{ fontSize: "10px", margin: 0 }}>STATUS:</span>
        <div className={`cmd-pill ${isHealthy ? "cmd-pill-emerald" : "cmd-pill-red"}`} style={{ fontSize: "11px" }}>
          <span className={`pulse-dot ${isHealthy ? "pulse-dot-emerald" : "pulse-dot-red"}`} style={{ width: "6px", height: "6px" }} />
          {isHealthy ? "API ONLINE" : "API OFFLINE"}
        </div>
      </div>
    </footer>
  );
}
