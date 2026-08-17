import os
import sys
import json
from fastapi.testclient import TestClient

# Add backend directory to sys.path
backend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend")
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from api import app, make_json_safe


def test_fastapi_endpoints():
    client = TestClient(app)

    print("\n================================")
    print("TESTING FASTAPI /health")
    print("================================")
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "healthy"}
    print("HEALTH CHECK PASSED:", res.json())

    print("\n================================")
    print("TESTING FASTAPI /analyze WITH heart.csv")
    print("================================")
    heart_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "heart.csv")
    assert os.path.exists(heart_path), "heart.csv must exist before running test"

    with open(heart_path, "rb") as f:
        response = client.post(
            "/analyze",
            files={"file": ("heart.csv", f, "text/csv")}
        )

    assert response.status_code == 200, f"Analysis failed with code {response.status_code}: {response.text}"
    json_data = response.json()

    print("\n--- FASTAPI /analyze JSON RESPONSE ---")
    print(json.dumps(json_data, indent=2))

    # Verify all required keys in API response
    required_keys = [
        "filename",
        "dataset_type",
        "problem_type",
        "target_column",
        "metrics",
        "risk",
        "issues",
        "recommendations",
        "top_features",
        "drift_score",
        "drift_features"
    ]

    for k in required_keys:
        assert k in json_data, f"Missing required key in API response: {k}"

    assert json_data["filename"] == "heart.csv"
    assert json_data["dataset_type"] == "tabular"
    assert json_data["problem_type"] == "binary_classification"
    assert json_data["target_column"] == "target"
    assert "accuracy" in json_data["metrics"]
    assert isinstance(json_data["risk"], (int, float))
    assert isinstance(json_data["issues"], list)
    assert isinstance(json_data["recommendations"], list)
    assert isinstance(json_data["top_features"], dict)
    assert isinstance(json_data["drift_score"], (int, float))
    assert isinstance(json_data["drift_features"], list)

    print("\n================================")
    print("FASTAPI API ENDPOINT VERIFICATION PASSED!")
    print("================================")


def test_invalid_file_handling():
    client = TestClient(app)
    # Test non-CSV file
    res = client.post("/analyze", files={"file": ("test.txt", b"hello world", "text/plain")})
    assert res.status_code == 400
    assert "Only CSV files are supported" in res.json()["detail"]

    # Test empty CSV file
    res_empty = client.post("/analyze", files={"file": ("empty.csv", b"", "text/csv")})
    assert res_empty.status_code == 400
    print("FASTAPI INVALID FILE HANDLING PASSED!")


if __name__ == "__main__":
    test_fastapi_endpoints()
    test_invalid_file_handling()
