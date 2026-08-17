import React, { useState } from "react";
import { AlertCircle, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

export default function ErrorCard({ error, onRetry }) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="cmd-card" style={{ padding: "28px", marginBottom: "32px", border: "1px solid rgba(239, 68, 68, 0.3)" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
        <div style={{
          background: "var(--status-red-bg)",
          padding: "12px",
          borderRadius: "50%",
          color: "var(--status-red)",
          display: "flex",
          flexShrink: 0
        }}>
          <AlertCircle size={24} />
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "16px", fontWeight: "800", color: "var(--status-red)", marginBottom: "4px" }}>
            ANALYSIS FAILED
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-main)", marginBottom: "14px" }}>
            Unable to complete reliability analysis. Please verify your dataset format and try again.
          </p>

          {/* Technical details toggle */}
          <button
            onClick={() => setShowDetails(!showDetails)}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              fontSize: "12px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: 0,
              marginBottom: showDetails ? "12px" : "18px"
            }}
          >
            <span>{showDetails ? "Hide Technical Details" : "Show Technical Details"}</span>
            {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showDetails && (
            <div style={{
              background: "var(--bg-input)",
              border: "1px solid var(--border-card)",
              borderRadius: "var(--radius-sm)",
              padding: "12px 14px",
              fontFamily: "monospace",
              fontSize: "12px",
              color: "#fca5a5",
              marginBottom: "18px",
              wordBreak: "break-all"
            }}>
              Backend Message: {error || "Unknown server error"}
            </div>
          )}

          <div>
            <button
              className="btn-cmd-primary"
              onClick={onRetry}
              style={{ background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", boxShadow: "0 4px 16px rgba(239, 68, 68, 0.3)" }}
            >
              <RefreshCw size={15} />
              <span>Try Again</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
