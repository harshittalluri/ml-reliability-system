import React, { useState, useRef } from "react";
import { UploadCloud, FileText, Play, Loader2, AlertCircle } from "lucide-react";

export default function FileUploader({ onAnalyze, isLoading, error }) {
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

  const displayError = error || localError;

  return (
    <section className="glass-panel" style={{ padding: "28px", marginBottom: "28px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
        <UploadCloud size={20} color="var(--primary)" /> Dataset Upload
      </h2>

      {/* Drag & Drop Area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: isDragOver ? "2px dashed var(--primary)" : "2px dashed rgba(255, 255, 255, 0.15)",
          borderRadius: "var(--radius-md)",
          padding: "36px 20px",
          textAlign: "center",
          background: isDragOver ? "rgba(99, 102, 241, 0.08)" : "rgba(15, 23, 42, 0.4)",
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
            background: "rgba(99, 102, 241, 0.15)",
            padding: "16px",
            borderRadius: "50%",
            color: "var(--primary-light)"
          }}>
            <UploadCloud size={32} />
          </div>
          <div>
            <p style={{ fontSize: "16px", fontWeight: "600", color: "var(--text-main)", marginBottom: "4px" }}>
              Drag & drop your CSV file here, or <span style={{ color: "var(--primary-light)", textDecoration: "underline" }}>browse</span>
            </p>
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
              Supports tabular and text datasets (.csv)
            </p>
          </div>
        </div>
      </div>

      {/* Selected File Card */}
      {selectedFile && (
        <div style={{
          marginTop: "16px",
          padding: "14px 18px",
          background: "rgba(30, 41, 59, 0.6)",
          borderRadius: "var(--radius-sm)",
          border: "1px solid var(--border-card)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <FileText size={20} color="var(--accent)" />
            <div>
              <span style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-main)" }}>
                Selected file: {selectedFile.name}
              </span>
              <span style={{ fontSize: "12px", color: "var(--text-muted)", marginLeft: "12px" }}>
                ({(selectedFile.size / 1024).toFixed(1)} KB)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {displayError && (
        <div style={{
          marginTop: "16px",
          padding: "12px 16px",
          background: "var(--danger-bg)",
          border: "1px solid rgba(239, 68, 68, 0.3)",
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          color: "var(--danger)",
          fontSize: "14px"
        }}>
          <AlertCircle size={18} />
          <span>{displayError}</span>
        </div>
      )}

      {/* Action Button */}
      <div style={{ marginTop: "20px", display: "flex", justifyContent: "flex-end" }}>
        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={!selectedFile || isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="spin" style={{ animation: "pulseGlow 1s infinite" }} />
              Analyzing Dataset...
            </>
          ) : (
            <>
              <Play size={18} />
              Analyze Dataset
            </>
          )}
        </button>
      </div>
    </section>
  );
}
