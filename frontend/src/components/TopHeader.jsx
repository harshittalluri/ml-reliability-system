import React from "react";
import { FileSpreadsheet, Menu, ChevronRight } from "lucide-react";

export default function TopHeader({ isHealthy, currentFilename, onToggleMobileSidebar }) {
  return (
    <header
      style={{
        height: "var(--header-height)",
        borderBottom: "1px solid var(--border-card)",
        background: "rgba(5, 7, 13, 0.85)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        position: "sticky",
        top: 0,
        zIndex: 30,
        padding: "0 36px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        {/* Mobile Sidebar Toggle */}
        <button
          onClick={onToggleMobileSidebar}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            display: window.innerWidth <= 992 ? "flex" : "none",
            alignItems: "center"
          }}
        >
          <Menu size={20} />
        </button>

        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "var(--text-dim)", fontWeight: "500" }}>
            <span>ML Reliability Center</span>
            <ChevronRight size={12} />
            <span style={{ color: "var(--text-muted)" }}>Overview</span>
          </div>
          <h1 style={{ fontSize: "16px", fontWeight: "700", margin: 0, lineHeight: 1.2 }}>
            Dashboard
          </h1>
        </div>
      </div>

      {/* Right side: API Status Pill + Dataset Pill */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {currentFilename ? (
          <div className="cmd-pill cmd-pill-violet">
            <FileSpreadsheet size={13} color="var(--accent-cyan-light)" />
            <span>{currentFilename}</span>
          </div>
        ) : (
          <div className="cmd-pill cmd-pill-cyan" style={{ opacity: 0.7 }}>
            No Dataset Loaded
          </div>
        )}

        <div className={`cmd-pill ${isHealthy ? "cmd-pill-emerald" : "cmd-pill-red"}`}>
          <span className={`pulse-dot ${isHealthy ? "pulse-dot-emerald" : "pulse-dot-red"}`} style={{ width: "6px", height: "6px" }} />
          {isHealthy ? "API ONLINE" : "API OFFLINE"}
        </div>
      </div>
    </header>
  );
}
