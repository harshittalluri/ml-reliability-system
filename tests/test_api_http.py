import os
import json
import time
import urllib.request
import urllib.parse
import uuid


def test_http_endpoints():
    base_url = "http://127.0.0.1:8000"

    print("\n================================")
    print("TESTING HTTP GET /health")
    print("================================")

    # Retry a few times in case uvicorn is still starting up
    health_ok = False
    for attempt in range(5):
        try:
            req = urllib.request.Request(f"{base_url}/health")
            with urllib.request.urlopen(req) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                print("HEALTH RESPONSE:", data)
                if data.get("status") == "healthy":
                    health_ok = True
                    break
        except Exception as e:
            print(f"Waiting for server... ({e})")
            time.sleep(1)

    assert health_ok, "FastAPI /health check failed"

    print("\n================================")
    print("TESTING HTTP POST /analyze with heart.csv")
    print("================================")

    heart_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "heart.csv")
    assert os.path.exists(heart_path), f"heart.csv not found at {heart_path}"

    with open(heart_path, "rb") as f:
        file_bytes = f.read()

    boundary = f"----WebKitFormBoundary{uuid.uuid4().hex}"
    content_type = f"multipart/form-data; boundary={boundary}"

    body = []
    body.append(f"--{boundary}".encode("utf-8"))
    body.append(b'Content-Disposition: form-data; name="file"; filename="heart.csv"')
    body.append(b"Content-Type: text/csv")
    body.append(b"")
    body.append(file_bytes)
    body.append(f"--{boundary}--".encode("utf-8"))
    body.append(b"")

    req_data = b"\r\n".join(body)

    req = urllib.request.Request(
        f"{base_url}/analyze",
        data=req_data,
        headers={"Content-Type": content_type},
        method="POST"
    )

    with urllib.request.urlopen(req) as resp:
        assert resp.status == 200, f"Expected 200, got {resp.status}"
        resp_json = json.loads(resp.read().decode("utf-8"))

    print("\n--- ACTUAL API RESPONSE FROM /analyze ---")
    print(json.dumps(resp_json, indent=2))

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
        assert k in resp_json, f"Missing key in API response: {k}"

    assert resp_json["filename"] == "heart.csv"
    assert resp_json["dataset_type"] == "tabular"
    assert resp_json["problem_type"] == "binary_classification"
    assert resp_json["target_column"] == "target"
    assert "accuracy" in resp_json["metrics"]
    assert isinstance(resp_json["risk"], (int, float))
    assert isinstance(resp_json["issues"], list)
    assert isinstance(resp_json["recommendations"], list)
    assert isinstance(resp_json["top_features"], dict)
    assert isinstance(resp_json["drift_score"], (int, float))
    assert isinstance(resp_json["drift_features"], list)

    print("\n================================")
    print("REAL HTTP FASTAPI INTEGRATION TEST PASSED!")
    print("================================")


if __name__ == "__main__":
    test_http_endpoints()
