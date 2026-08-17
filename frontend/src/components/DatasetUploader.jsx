import React, { useState, useRef } from "react";
import { UploadCloud, FileText, ArrowRight, Loader2, AlertCircle, CheckCircle2, Terminal, X } from "lucide-react";

export default function DatasetUploader({ onAnalyze, isLoading, isAnalyzed, error }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [localError, setLocalError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (file) => {
    setLocalError(null);
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setLocalError("Only CSV files are supported.");
      setSelectedFile(null);
      return;
    }

    if (file.size === 0) {
      setLocalError("Uploaded CSV file is empty.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setLocalError("Please select a CSV file first.");
      return;
    }
    onAnalyze(selectedFile);
  };

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    setLocalError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const displayError = error || localError;

  const analysisStages = [
    { label: "Uploading dataset", done: true },
    { label: "Analyzing dataset quality & schemas", active: true },
    { label: "Evaluating model metrics", active: true },
    { label: "Detecting distribution drift", active: true },
    { label: "Generating reliability report", active: true }
  ];

  return (
    <section id="section-overview" style={{ marginBottom: "32px" }}>
      {/* Top Header */}
      <div style={{ marginBottom: "24px" }}>
        <h2 style={{ fontSize: "26px", fontWeight: "800", marginBottom: "4px", background: "linear-gradient(90deg, #f8fafc 0%, #cbd5e1 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          ML Reliability Command Center
        </h2>
        <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>
          Analyze, monitor and explain machine learning reliability.
        </p>
      </div>

      {/* Upload or Analysis Console Panel */}
      <div className="cmd-card" style={{ padding: "28px" }}>
        {isLoading ? (
          /* LOADING STATE CONSOLE */
          <div style={{ padding: "8px 0" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Terminal size={20} color="var(--accent-violet-light)" />
                <div style={{ fontFamily: "var(--font-heading)", fontWeight: "700", fontSize: "14px", letterSpacing: "0.05em", color: "var(--accent-violet-light)" }}>
                  ANALYZING DATASET...
                </div>
              </div>
              <div className="cmd-pill cmd-pill-violet" style={{ fontSize: "11px" }}>
                <Loader2 size={12} style={{ animation: "pulseRing 1.5s infinite animate-spin" }} /> PIPELINE ACTIVE
              </div>
            </div>

            {/* Stages */}
            <div style={{
              background: "var(--bg-input)",
              border: "1px solid var(--border-card)",
              borderRadius: "var(--radius-sm)",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }}>
              {analysisStages.map((stage, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "13px", color: "var(--text-main)" }}>
                  {stage.done && !stage.active ? (
                    <CheckCircle2 size={16} color="var(--status-emerald)" />
                  ) : (
                    <Loader2 size={16} color="var(--accent-cyan)" style={{ animation: `pulseRing ${1 + idx * 0.2}s infinite` }} />
                  )}
                  <span>{stage.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* UPLOAD PANEL */
          <div>
            <div className="cmd-section-label" style={{ marginBottom: "4px" }}>
              ANALYZE DATASET
            </div>
            <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "20px" }}>
              Upload a CSV dataset to begin reliability analysis.
            </p>

            {/* Dropzone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: isDragOver ? "2px dashed var(--accent-violet)" : "2px dashed rgba(255, 255, 255, 0.12)",
                borderRadius: "var(--radius-sm)",
                padding: "36px 20px",
                textAlign: "center",
                background: isDragOver ? "rgba(139, 92, 246, 0.08)" : "var(--bg-input)",
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              <input
                type="file"
                accept=".csv"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
              />

              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                <div style={{
                  background: "rgba(139, 92, 246, 0.12)",
                  border: "1px solid rgba(139, 92, 246, 0.25)",
                  padding: "14px",
                  borderRadius: "50%",
                  color: "var(--accent-violet-light)"
                }}>
                  <UploadCloud size={28} />
                </div>
                <div>
                  <p style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-main)", marginBottom: "4px" }}>
                    Drag & Drop CSV or <span style={{ color: "var(--accent-cyan)", textDecoration: "underline" }}>Browse Files</span>
                  </p>
                  <p style={{ fontSize: "12px", color: "var(--text-dim)" }}>
                    Supports tabular and text machine learning datasets (.csv)
                  </p>
                </div>
              </div>
            </div>

            {/* File Card State */}
            {selectedFile && (
              <div style={{
                marginTop: "16px",
                padding: "14px 18px",
                background: "var(--bg-input)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border-glow)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <FileText size={18} color="var(--accent-cyan)" />
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>
                      ◉ {selectedFile.name}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-dim)", marginTop: "2px" }}>
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div className={`cmd-pill ${isAnalyzed ? "cmd-pill-violet" : "cmd-pill-emerald"}`} style={{ fontSize: "10px" }}>
                    {isAnalyzed ? "ANALYZED" : "READY"}
                  </div>
                  <button
                    onClick={handleRemoveFile}
                    title="Remove file"
                    style={{ background: "none", border: "none", color: "var(--text-dim)", cursor: "pointer", display: "flex" }}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Error Message */}
            {displayError && (
              <div style={{
                marginTop: "16px",
                padding: "12px 16px",
                background: "var(--status-red-bg)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                color: "var(--status-red)",
                fontSize: "13px"
              }}>
                <AlertCircle size={16} />
                <span>{displayError}</span>
              </div>
            )}

            {/* Submit Button */}
            <div style={{ marginTop: "20px", display: "flex", justifyContent: "flex-end" }}>
              <button
                className="btn-cmd-primary"
                onClick={handleSubmit}
                disabled={!selectedFile || isLoading}
              >
                <span>RUN RELIABILITY ANALYSIS</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
