import io
import sys
import os
import traceback
import numpy as np
import pandas as pd
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Ensure parent directory and backend directory are in path
sys.path.insert(0, os.path.dirname(__file__))

from main_pipeline import main


def make_json_safe(value):
    """
    Recursively converts NumPy arrays, scalars, NaNs, infinities, and non-serializable
    objects into clean Python primitive types (dict, list, int, float, str, bool, None).
    """
    if value is None:
        return None
    elif isinstance(value, bool):
        return value
    elif isinstance(value, (int, np.integer)):
        return int(value)
    elif isinstance(value, (float, np.floating)):
        if np.isnan(value) or np.isinf(value):
            return None
        return float(value)
    elif isinstance(value, str):
        return value
    elif isinstance(value, np.ndarray):
        return make_json_safe(value.tolist())
    elif isinstance(value, dict):
        return {str(k): make_json_safe(v) for k, v in value.items()}
    elif isinstance(value, (list, tuple, set)):
        return [make_json_safe(v) for v in value]
    elif hasattr(value, "tolist"):
        try:
            return make_json_safe(value.tolist())
        except Exception:
            return str(value)
    elif hasattr(value, "to_dict"):
        try:
            return make_json_safe(value.to_dict())
        except Exception:
            return str(value)
    else:
        try:
            return str(value)
        except Exception:
            return None


# ==========================================
# Create FastAPI application
# ==========================================

app = FastAPI(
    title="ML Reliability Analyzer API",
    description="API for analyzing machine learning dataset and model reliability",
    version="1.0.0"
)


# ==========================================
# CORS
# Allows React frontend / Streamlit / external clients to communicate
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# Home
# ==========================================

@app.get("/")
def home():
    return {
        "message": "ML Reliability Analyzer API is running"
    }


# ==========================================
# Health Check
# ==========================================

@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


# ==========================================
# Analyze Dataset
# ==========================================

@app.post("/analyze")
async def analyze_dataset(file: UploadFile = File(...)):

    # Check file type
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Only CSV files are supported."
        )

    try:
        # Read uploaded file
        contents = await file.read()

        if not contents or len(contents.strip()) == 0:
            raise HTTPException(
                status_code=400,
                detail="Uploaded CSV file is empty."
            )

        try:
            df = pd.read_csv(io.BytesIO(contents))
        except Exception as csv_err:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid CSV formatting: {str(csv_err)}"
            )

        # Check dataset empty
        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="Uploaded CSV is empty."
            )

        print("\n================================")
        print("NEW DATASET RECEIVED")
        print("================================")
        print("Filename:", file.filename)
        print("Shape:", df.shape)
        print("Columns:", df.columns.tolist())

        # Run ML Reliability Pipeline
        print("\nStarting ML Reliability Pipeline...")
        results = main(df)
        print("\nML Reliability Pipeline completed.")

        # Structure response dictionary
        raw_response = {
            "filename": file.filename,
            "dataset_type": results.get("dataset_type"),
            "problem_type": results.get("problem_type"),
            "target_column": results.get("target_column"),
            "metrics": results.get("metrics", {}),
            "risk": results.get("risk"),
            "issues": results.get("issues", []),
            "recommendations": results.get("recommendations", []),
            "top_features": results.get("top_features", {}),
            "drift_score": results.get("drift_score"),
            "drift_features": results.get("drift_features", []),
            "drift_scores": results.get("drift_scores", {}),
            "shap_values": results.get("shap_values"),
            "sample_data": results.get("sample_data")
        }

        # Ensure all data in response is JSON serializable
        clean_response = make_json_safe(raw_response)

        return clean_response

    except HTTPException:
        raise

    except Exception as e:
        print("\n================================")
        print("ML PIPELINE ERROR")
        print("================================")
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"{type(e).__name__}: {str(e)}"
        )