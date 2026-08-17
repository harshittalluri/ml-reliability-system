import React from "react";
import { FileSpreadsheet, Menu } from "lucide-react";

export default function Header({ isHealthy, currentFilename, onToggleMobileSidebar }) {
  return (
    <header
      style={{
        height: "var(--header-height)",
        borderBottom: "1px solid var(--border-subtle)",
        background: "rgba(11, 15, 25, 0.8)",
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
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {/* Mobile menu trigger */}
        <button
          onClick={onToggleMobileSidebar}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-secondary)",
            cursor: "pointer",
            display: window.innerWidth <= 992 ? "flex" : "none",
            alignItems: "center",
            padding: "4px"
          }}
        >
          <Menu size={22} />
        </button>

        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <h1 style={{ fontSize: "18px", fontWeight: "700", margin: 0 }}>
              ML Reliability Center
            </h1>

            {/* API Status Dot */}
            <div className={`status-pill ${isHealthy ? "status-success" : "status-danger"}`}>
              <span style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: isHealthy ? "var(--status-success)" : "var(--status-danger)"
              }} />
              {isHealthy ? "API Connected" : "Backend Offline"}
            </div>
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: 0 }}>
            Monitor, diagnose and improve machine learning reliability
          </p>
        </div>
      </div>

      {/* Right Side: Uploaded Dataset Name */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {currentFilename ? (
          <div style={{
            background: "rgba(99, 102, 241, 0.1)",
            border: "1px solid rgba(99, 102, 241, 0.25)",
            padding: "6px 14px",
            borderRadius: "var(--radius-sm)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
            fontWeight: "600",
            color: "var(--primary-light)"
          }}>
            <FileSpreadsheet size={15} color="var(--accent-cyan)" />
            <span>{currentFilename}</span>
          </div>
        ) : (
          <div style={{ fontSize: "12px", color: "var(--text-tertiary)" }}>
            No Dataset Selected
          </div>
        )}
      </div>
    </header>
  );
}
