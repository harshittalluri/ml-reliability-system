import React from "react";
import { AlertOctagon, CheckCircle2 } from "lucide-react";
import { safeArray } from "../utils/safeData";

export default function IssueCenter({ issues }) {
  const issuesList = safeArray(issues);

  return (
    <div className="cmd-card" style={{ padding: "24px" }}>
      <div className="cmd-section-label" style={{ marginBottom: "16px" }}>
        RELIABILITY ISSUES ({issuesList.length})
      </div>

      {issuesList.length === 0 ? (
        <div style={{
          padding: "20px",
          background: "var(--status-emerald-bg)",
          border: "1px solid rgba(16, 185, 129, 0.25)",
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          color: "var(--status-emerald)"
        }}>
          <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: "14px", fontWeight: "700" }}>✓ NO CRITICAL ISSUES DETECTED</div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
              No critical issues detected. Your dataset and model are operating within expected reliability thresholds.
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {issuesList.map((issueItem, idx) => (
            <div
              key={idx}
              style={{
                padding: "14px 16px",
                background: "var(--status-amber-bg)",
                border: "1px solid rgba(245, 158, 11, 0.25)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                alignItems: "flex-start",
                gap: "12px",
                color: "#fef08a",
                fontSize: "13px"
              }}
            >
              <AlertOctagon size={16} color="var(--status-amber)" style={{ marginTop: "2px", flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "11px", fontWeight: "800", color: "var(--status-amber)" }}>
                    {idx + 1}.
                  </span>
                  <span style={{ fontWeight: "500", color: "#fef08a" }}>{issueItem}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
