import React from "react";
import { ShieldAlert, UploadCloud } from "lucide-react";

export default function EmptyState() {
  return (
    <div className="cmd-card" style={{ padding: "48px 24px", textAlign: "center", marginBottom: "32px" }}>
      <div style={{
        background: "rgba(139, 92, 246, 0.08)",
        border: "1px solid rgba(139, 92, 246, 0.2)",
        width: "64px",
        height: "64px",
        borderRadius: "50%",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--accent-violet-light)",
        marginBottom: "16px"
      }}>
        <ShieldAlert size={32} />
      </div>

      <div className="cmd-section-label" style={{ fontSize: "12px", marginBottom: "6px" }}>
        NO DATASET ANALYZED
      </div>

      <p style={{ fontSize: "14px", color: "var(--text-muted)", maxWidth: "420px", margin: "0 auto 20px" }}>
        Upload a CSV dataset to initialize the reliability monitor and generate model diagnostic metrics.
      </p>
    </div>
  );
}
