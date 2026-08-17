import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import TopHeader from "./components/TopHeader";
import DatasetUploader from "./components/DatasetUploader";
import EmptyState from "./components/EmptyState";
import ErrorCard from "./components/ErrorCard";
import HealthStatus from "./components/HealthStatus";
import DatasetIntelligence from "./components/DatasetIntelligence";
import ModelPerformancePage from "./components/ModelPerformancePage";
import ReliabilityScore from "./components/ReliabilityScore";
import IssueCenter from "./components/IssueCenter";
import RecommendationCenter from "./components/RecommendationCenter";
import DriftMonitor from "./components/DriftMonitor";
import FeatureIntelligence from "./components/FeatureIntelligence";
import ExplainabilityPanel from "./components/ExplainabilityPanel";
import DatasetHealthPanel from "./components/DatasetHealthPanel";
import SystemStatus from "./components/SystemStatus";
import { checkHealth, analyzeDataset } from "./services/api";

export default function App() {
  const [activeSection, setActiveSection] = useState("section-overview");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isHealthy, setIsHealthy] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [error, setError] = useState(null);

  // Check backend health on mount & periodic polling
  useEffect(() => {
    const verifyHealth = async () => {
      try {
        await checkHealth();
        setIsHealthy(true);
      } catch (err) {
        setIsHealthy(false);
      }
    };
    verifyHealth();

    const interval = setInterval(verifyHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleAnalyze = async (file) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const results = await analyzeDataset(file);
      setAnalysisResults(results);
      setIsHealthy(true);

      // Auto-scroll to dataset section
      setTimeout(() => {
        const datasetEl = document.getElementById("section-dataset");
        if (datasetEl) {
          datasetEl.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    } catch (err) {
      console.error("Analysis execution error:", err);
      setError(err.message || "Failed to analyze dataset.");
      if (err.message && err.message.includes("connection failed")) {
        setIsHealthy(false);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRetry = () => {
    setError(null);
  };

  return (
    <div className="cmd-layout">
      {/* Sidebar Navigation */}
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        isHealthy={isHealthy}
        isOpen={mobileSidebarOpen}
        setIsOpen={setMobileSidebarOpen}
      />

      {/* Main Command Center Workspace */}
      <div className="cmd-main">
        {/* HEADER: ML Reliability Command Center, API ONLINE, Dataset filename */}
        <TopHeader
          isHealthy={isHealthy}
          currentFilename={analysisResults?.filename}
          onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        />

        <main className="cmd-content">
          {/* Hero Dataset Uploader / Console */}
          <DatasetUploader
            onAnalyze={handleAnalyze}
            isLoading={isAnalyzing}
            isAnalyzed={Boolean(analysisResults)}
            error={null}
          />

          {/* Error Card */}
          {error && <ErrorCard error={error} onRetry={handleRetry} />}

          {/* Empty State */}
          {!analysisResults && !isAnalyzing && !error && <EmptyState />}

          {/* Analysis Dashboard */}
          {analysisResults && (
            <div>
              {/* Overall Health Status Banner */}
              <HealthStatus
                issues={analysisResults.issues}
                risk={analysisResults.risk}
                metrics={analysisResults.metrics}
                driftScore={analysisResults.drift_score}
              />

              {/* 1. DATASET INTELLIGENCE */}
              <DatasetIntelligence
                filename={analysisResults.filename}
                datasetType={analysisResults.dataset_type}
                problemType={analysisResults.problem_type}
                targetColumn={analysisResults.target_column}
              />

              {/* 2. MODEL PERFORMANCE (KPI cards & Comparative Chart) */}
              <ModelPerformancePage metrics={analysisResults.metrics} />

              {/* 3. RELIABILITY (Failure Risk Score, Issues, Recommendations) */}
              <ReliabilityScore risk={analysisResults.risk} />

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: "20px",
                marginBottom: "32px"
              }}>
                <IssueCenter issues={analysisResults.issues} />
                <RecommendationCenter recommendations={analysisResults.recommendations} />
              </div>

              {/* 4. MONITORING (Drift Score, Drifted Features, Drift Chart) */}
              <DriftMonitor
                driftScore={analysisResults.drift_score}
                driftFeatures={analysisResults.drift_features}
                driftScores={analysisResults.drift_scores}
              />

              {/* 5. EXPLAINABILITY (Feature Importance, SHAP Analysis) */}
              <FeatureIntelligence topFeatures={analysisResults.top_features} />

              <ExplainabilityPanel
                shapValues={analysisResults.shap_values}
                sampleData={analysisResults.sample_data}
              />

              {/* Diagnostic Dataset Health Panel */}
              <DatasetHealthPanel results={analysisResults} />
            </div>
          )}

          {/* Footer System Status */}
          <SystemStatus isHealthy={isHealthy} />
        </main>
      </div>
    </div>
  );
}
