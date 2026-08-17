import React from "react";
import { AlertOctagon, CheckCircle2 } from "lucide-react";

export default function IssuesPanel({ issues }) {
  const issuesList = issues || [];

  return (
    <div className="saas-card" style={{ padding: "24px" }}>
      <h3 style={{ fontSize: "16px", fontWeight: "600", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
        <AlertOctagon size={18} color={issuesList.length > 0 ? "var(--status-warning)" : "var(--status-success)"} />
        Reliability Issues
      </h3>

      {issuesList.length === 0 ? (
        <div style={{
          padding: "16px",
          background: "var(--status-success-bg)",
          border: "1px solid rgba(16, 185, 129, 0.25)",
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          color: "var(--status-success)",
          fontSize: "13px",
          fontWeight: "500"
        }}>
          <CheckCircle2 size={18} />
          <span>✓ No critical issues detected</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {issuesList.map((issue, idx) => (
            <div
              key={idx}
              style={{
                padding: "12px 16px",
                background: "var(--status-warning-bg)",
                border: "1px solid rgba(245, 158, 11, 0.25)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                color: "#fef08a",
                fontSize: "13px"
              }}
            >
              <AlertOctagon size={16} color="var(--status-warning)" style={{ flexShrink: 0 }} />
              <span>{issue}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
