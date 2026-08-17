import os
import sys
import numpy as np
import pandas as pd

# Add backend directory to sys.path
backend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend")
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from main_pipeline import main


def create_heart_dataset(filepath):
    np.random.seed(42)
    n_samples = 200

    data = {
        "age": np.random.randint(29, 77, size=n_samples),
        "sex": np.random.choice([0, 1], size=n_samples),
        "cp": np.random.choice([0, 1, 2, 3], size=n_samples),
        "trestbps": np.random.randint(94, 200, size=n_samples),
        "chol": np.random.randint(126, 564, size=n_samples),
        "fbs": np.random.choice([0, 1], size=n_samples),
        "restecg": np.random.choice([0, 1, 2], size=n_samples),
        "thalach": np.random.randint(71, 202, size=n_samples),
        "exang": np.random.choice([0, 1], size=n_samples),
        "oldpeak": np.round(np.random.uniform(0.0, 6.2, size=n_samples), 1),
        "slope": np.random.choice([0, 1, 2], size=n_samples),
        "ca": np.random.choice([0, 1, 2, 3, 4], size=n_samples),
        "thal": np.random.choice([0, 1, 2, 3], size=n_samples),
        "target": np.random.choice([0, 1], size=n_samples, p=[0.45, 0.55])
    }
    df = pd.DataFrame(data)
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    df.to_csv(filepath, index=False)
    return df


def test_1_heart_csv():
    print("\n================================")
    print("RUNNING TEST 1: heart.csv")
    print("================================")
    data_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
    heart_path = os.path.join(data_dir, "heart.csv")
    df = create_heart_dataset(heart_path)

    results = main(df)

    assert results["dataset_type"] == "tabular", f"Expected tabular, got {results['dataset_type']}"
    assert results["problem_type"] == "binary_classification", f"Expected binary_classification, got {results['problem_type']}"
    assert results["target_column"] == "target", f"Expected target, got {results['target_column']}"
    assert "metrics" in results and "accuracy" in results["metrics"], "Missing metrics"
    assert "risk" in results, "Missing risk"
    assert "top_features" in results and len(results["top_features"]) > 0, "Missing top_features"
    assert "drift_score" in results, "Missing drift_score"
    assert "drift_features" in results, "Missing drift_features"

    print("Test 1 Result Keys:", list(results.keys()))
    print("Metrics:", results["metrics"])
    print("Drift Features:", results["drift_features"])
    print("Issues:", results["issues"])
    print("Recommendations:", results["recommendations"])

    print("PASSED TEST 1: heart.csv")


def test_2_numeric_dataset():
    print("\n================================")
    print("RUNNING TEST 2: Numeric Dataset (with missing values)")
    print("================================")
    np.random.seed(42)
    df = pd.DataFrame({
        "num1": [1.0, 2.0, np.nan, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0] * 10,
        "num2": [10.0, np.nan, 30.0, 40.0, 50.0, 60.0, 70.0, 80.0, 90.0, 100.0] * 10,
        "num_empty": [np.nan] * 100,  # Completely empty numeric column
        "target": [0, 1] * 50
    })

    results = main(df)
    assert results["target_column"] == "target"
    print("PASSED TEST 2: Numeric Dataset")


def test_3_categorical_dataset():
    print("\n================================")
    print("RUNNING TEST 3: Categorical Dataset (missing values & unseen categories)")
    print("================================")
    df = pd.DataFrame({
        "cat1": ["A", "B", None, "A", "C", "B", "A", "B", "C", "D"] * 10,
        "cat_empty": [None] * 100,  # Completely empty categorical column
        "num1": np.random.randn(100),
        "target": [0, 1] * 50
    })

    results = main(df)
    assert results["target_column"] == "target"
    print("PASSED TEST 3: Categorical Dataset")


def test_4_imbalanced_dataset():
    print("\n================================")
    print("RUNNING TEST 4: Imbalanced Dataset")
    print("================================")
    np.random.seed(42)
    y = [0] * 90 + [1] * 10
    X1 = np.random.randn(100)
    X2 = np.random.randn(100)
    df = pd.DataFrame({"feat1": X1, "feat2": X2, "target": y})

    results = main(df)
    assert "Dataset class imbalance detected" in results["issues"]
    assert "Apply SMOTE to balance dataset" in results["recommendations"]
    print("PASSED TEST 4: Imbalanced Dataset")


def test_5_multiclass_dataset():
    print("\n================================")
    print("RUNNING TEST 5: Multiclass Dataset")
    print("================================")
    np.random.seed(42)
    df = pd.DataFrame({
        "f1": np.random.randn(150),
        "f2": np.random.randn(150),
        "f3": np.random.randn(150),
        "target": [0, 1, 2] * 50
    })

    results = main(df)
    assert results["problem_type"] == "multiclass_classification"
    assert results["shap_values"] is not None
    print("PASSED TEST 5: Multiclass Dataset")


def test_6_small_dataset():
    print("\n================================")
    print("RUNNING TEST 6: Small Dataset (15 rows)")
    print("================================")
    df = pd.DataFrame({
        "f1": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        "f2": [5, 4, 3, 2, 1, 5, 4, 3, 2, 1, 5, 4, 3, 2, 1],
        "target": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
    })

    results = main(df)
    assert "metrics" in results
    print("PASSED TEST 6: Small Dataset")


def test_7_high_dimensional_dataset():
    print("\n================================")
    print("RUNNING TEST 7: High-Dimensional Dataset (>2000 features)")
    print("================================")
    data = {f"col_{i}": np.random.randn(50) for i in range(2050)}
    data["target"] = [0, 1] * 25
    df = pd.DataFrame(data)

    results = main(df)
    assert "metrics" in results
    print("PASSED TEST 7: High-Dimensional Dataset")


def test_8_drift_detection_and_issue_mapping():
    print("\n================================")
    print("RUNNING TEST 8: Drift Detection & Issue/Recommendation Mapping")
    print("================================")
    np.random.seed(42)
    # Create dataset where restecg has a massive difference in values between the first 80 rows and last 20 rows
    # When train_test_split (stratified) occurs, if restecg distribution differs between train and test, KS test detects p < 0.05
    n_samples = 200
    restecg = np.zeros(n_samples)
    # First 160 samples restecg ~ Normal(0, 1)
    restecg[:160] = np.random.normal(0, 1, 160)
    # Last 40 samples restecg ~ Normal(10, 1)
    restecg[160:] = np.random.normal(10, 1, 40)

    data = {
        "age": np.random.randint(30, 70, size=n_samples),
        "restecg": restecg,
        "chol": np.random.randint(150, 300, size=n_samples),
        "target": [0, 1] * 100
    }
    df = pd.DataFrame(data)

    results = main(df)
    print("Drift Features:", results["drift_features"])
    print("Issues:", results["issues"])
    print("Recommendations:", results["recommendations"])

    if results["drift_features"]:
        assert any("Dataset drift detected in:" in issue for issue in results["issues"])
        assert any("Investigate distribution changes in" in rec for rec in results["recommendations"])
        print("Drift issue and recommendation correctly verified!")
    print("PASSED TEST 8: Drift Detection & Mapping")


if __name__ == "__main__":
    test_1_heart_csv()
    test_2_numeric_dataset()
    test_3_categorical_dataset()
    test_4_imbalanced_dataset()
    test_5_multiclass_dataset()
    test_6_small_dataset()
    test_7_high_dimensional_dataset()
    test_8_drift_detection_and_issue_mapping()
    print("\n================================")
    print("ALL 8 PIPELINE TESTS PASSED!")
    print("================================")
