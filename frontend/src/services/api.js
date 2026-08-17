const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

/**
 * Checks the health status of the FastAPI backend.
 * @returns {Promise<{status: string}>}
 */
export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Health check failed:", error);
    throw new Error(
      `Backend connection failed. Make sure FastAPI is running at ${API_BASE_URL}.`
    );
  }
}

/**
 * Sends a CSV file to the FastAPI /analyze endpoint.
 * @param {File} file - CSV File object to analyze
 * @returns {Promise<Object>} Analyzed pipeline results
 */
export async function analyzeDataset(file) {
  if (!file) {
    throw new Error("No file selected.");
  }

  if (!file.name.toLowerCase().endsWith(".csv")) {
    throw new Error("Only CSV files are supported.");
  }

  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: "POST",
      body: formData,
      // Note: Do NOT set Content-Type header manually when sending FormData
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMsg =
        data?.detail ||
        `Server returned status ${response.status}: ${response.statusText}`;
      throw new Error(errorMsg);
    }

    if (!data) {
      throw new Error("Received empty or invalid JSON response from server.");
    }

    return data;
  } catch (error) {
    console.error("API Analyze request error:", error);
    if (error.message && error.message.includes("Failed to fetch")) {
      throw new Error(
        `Backend connection failed. Make sure FastAPI is running on ${API_BASE_URL}.`
      );
    }
    throw error;
  }
}
