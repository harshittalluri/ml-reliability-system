import os
import joblib
import optuna
import shap
import numpy as np
import pandas as pd
from scipy.stats import ks_2samp
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import LabelEncoder

from engine.recommendation_engine import generate_recommendations
from analyzers.dataset_analyzer import analyze_dataset
from analyzers.model_analyzer import analyze_model
from engine.failure_predictor import calculate_failure_risk
from engine.fix_engine import fix_class_imbalance, fit_scale_features, transform_scale_features


# -------------------------------
# Detect dataset type
# -------------------------------
def detect_dataset_type(df):
    text_cols = df.select_dtypes(include="object").columns
    if len(text_cols) >= 1 and df[text_cols[0]].astype(str).str.len().mean() > 20:
        return "text"
    return "tabular"


# -------------------------------
# Detect text column
# -------------------------------
def detect_text_column(df):
    text_cols = df.select_dtypes(include="object").columns
    for col in text_cols:
        if df[col].astype(str).str.len().mean() > 30:
            return col
    return text_cols[0] if len(text_cols) > 0 else df.columns[0]


# -------------------------------
# Hyperparameter tuning
# -------------------------------
def tune_random_forest(X_train, y_train, X_test, y_test):
    def objective(trial):
        params = {
            "n_estimators": trial.suggest_int("n_estimators", 50, 120),
            "max_depth": trial.suggest_int("max_depth", 3, 10),
        }
        model = RandomForestClassifier(**params, random_state=42, n_jobs=-1)
        model.fit(X_train, y_train)
        preds = model.predict(X_test)
        return accuracy_score(y_test, preds)

    optuna.logging.set_verbosity(optuna.logging.WARNING)
    study = optuna.create_study(direction="maximize")
    study.optimize(objective, n_trials=5)

    best_params = study.best_params
    best_model = RandomForestClassifier(**best_params, random_state=42, n_jobs=-1)
    best_model.fit(X_train, y_train)
    return best_model


# -------------------------------
# Detect ML Issues
# -------------------------------
def detect_issues(dataset_report, model_metrics, drift_features=None):
    issues = []

    class_dist = dataset_report.get("class_distribution", {})
    if class_dist:
        total = sum(class_dist.values())
        if total > 0:
            imbalance_ratio = max(class_dist.values()) / total
            if imbalance_ratio > 0.65:
                issues.append("Dataset class imbalance detected")

    if model_metrics.get("accuracy", 1.0) < 0.85:
        issues.append("Model accuracy could be improved")

    if model_metrics.get("precision", 0) < model_metrics.get("recall", 0):
        issues.append("Precision lower than recall (possible false positives)")

    if drift_features:
        issues.append("Dataset drift detected in: " + ", ".join(drift_features))

    return issues


# -------------------------------
# Detect ML problem type
# -------------------------------
def detect_problem_type(y):
    y_series = pd.Series(y)
    unique_values = y_series.nunique()

    if pd.api.types.is_numeric_dtype(y_series) and unique_values > 20:
        return "regression"

    if unique_values == 2:
        return "binary_classification"

    return "multiclass_classification"


# -------------------------------
# Detect target column
# -------------------------------
def detect_target_column(df):
    possible_targets = [
        "target",
        "label",
        "class",
        "loan_status",
        "survived",
        "heartdisease",
        "diagnosis",
        "outcome"
    ]

    columns_lower = [c.lower() for c in df.columns]

    for t in possible_targets:
        if t in columns_lower:
            return df.columns[columns_lower.index(t)]

    # fallback -> last column
    return df.columns[-1]


# -------------------------------
# Detect dataset drift
# -------------------------------
def detect_dataset_drift(train_data, new_data):
    drift_scores = {}

    for col in train_data.columns:
        try:
            s1 = pd.to_numeric(train_data[col], errors='coerce').dropna()
            s2 = pd.to_numeric(new_data[col], errors='coerce').dropna()
            if len(s1) > 1 and len(s2) > 1:
                stat, p_value = ks_2samp(s1, s2)
                drift_scores[col] = float(p_value)
        except Exception:
            pass

    drift_features = [k for k, v in drift_scores.items() if v < 0.05]

    total_cols = len(train_data.columns)
    drift_score = float(len(drift_features) / total_cols) if total_cols > 0 else 0.0

    return drift_score, drift_features, drift_scores


# -------------------------------
# Main Pipeline
# -------------------------------
def main(df):
    if df is None or df.empty:
        raise ValueError("Uploaded CSV dataframe is empty.")

    dataset_type = detect_dataset_type(df)
    print("Detected Dataset Type:", dataset_type)

    target = detect_target_column(df)
    print("Target column detected:", target)

    # ===========================
    # TEXT DATASET PIPELINE
    # ===========================
    if dataset_type == "text":
        text_col = detect_text_column(df)
        X = df[text_col].astype(str)
        y = df[target].copy()

        if y.dtype == "object" or str(y.dtype) == "category":
            le = LabelEncoder()
            y = le.fit_transform(y)
        else:
            y = y.to_numpy()

        problem_type = detect_problem_type(y)

        vectorizer = TfidfVectorizer(max_features=5000)
        X = vectorizer.fit_transform(X)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        model = LogisticRegression(max_iter=200)
        model.fit(X_train, y_train)

        metrics = analyze_model(model, X_test, y_test)
        dataset_report = {
            "class_distribution": pd.Series(y).value_counts().to_dict(),
            "missing_values": df.isnull().sum().to_dict(),
            "num_rows": df.shape[0],
            "num_features": 1
        }

        drift_score = 0.0
        drift_features = []
        drift_scores = {}

        issues = detect_issues(dataset_report, metrics, drift_features)
        risk = calculate_failure_risk(metrics, dataset_report)
        recommendations = generate_recommendations(
            dataset_report, metrics, drift_features=drift_features, feature_importance_calculated=False
        )

        return {
            "dataset_type": "text",
            "problem_type": problem_type,
            "target_column": target,
            "metrics": metrics,
            "risk": risk,
            "issues": issues,
            "recommendations": recommendations,
            "top_features": {},
            "shap_values": None,
            "sample_data": None,
            "drift_score": drift_score,
            "drift_features": drift_features,
            "drift_scores": drift_scores
        }

    # ===========================
    # TABULAR DATASET PIPELINE
    # ===========================
    else:
        # Separate features and target
        X = df.drop(columns=[target]).copy()
        y = df[target].copy()

        # Encode target safely
        if y.dtype == "object" or str(y.dtype) == "category":
            le = LabelEncoder()
            y = le.fit_transform(y)
        else:
            y = y.to_numpy()

        problem_type = detect_problem_type(y)
        print("Detected Problem Type:", problem_type)

        # --------------------------------
        # 1. Train/Test split FIRST
        # --------------------------------
        unique_y = pd.Series(y).value_counts()
        can_stratify = (len(unique_y) >= 2) and (unique_y.min() >= 2)
        strat = y if can_stratify else None

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=strat
        )

        # --------------------------------
        # 2. Identify column types on X_train
        # --------------------------------
        num_cols = X_train.select_dtypes(
            include=["int64", "int32", "float64", "float32"]
        ).columns.tolist()

        cat_cols = X_train.select_dtypes(
            include=["object", "category", "bool"]
        ).columns.tolist()

        # --------------------------------
        # 3. Numeric Missing Values
        # --------------------------------
        if len(num_cols) > 0:
            for col in num_cols:
                if X_train[col].dropna().empty:
                    X_train[col] = X_train[col].fillna(0)
                    X_test[col] = X_test[col].fillna(0)

            num_imputer = SimpleImputer(strategy="median")
            num_imputer.fit(X_train[num_cols])
            X_train[num_cols] = num_imputer.transform(X_train[num_cols])
            X_test[num_cols] = num_imputer.transform(X_test[num_cols])

        # --------------------------------
        # 4. Categorical Missing Values
        # --------------------------------
        if len(cat_cols) > 0:
            for col in cat_cols:
                mode_vals = X_train[col].mode()
                fill_val = mode_vals.iloc[0] if len(mode_vals) > 0 and pd.notna(mode_vals.iloc[0]) else "Unknown"
                X_train[col] = X_train[col].fillna(fill_val)
                X_test[col] = X_test[col].fillna(fill_val)

        # --------------------------------
        # 5. Categorical Encoding
        # --------------------------------
        if len(cat_cols) > 0:
            X_train = pd.get_dummies(X_train, columns=cat_cols, drop_first=True)
            X_test = pd.get_dummies(X_test, columns=cat_cols, drop_first=True)
            X_test = X_test.reindex(columns=X_train.columns, fill_value=0)

        # Limit number of features if high-dimensional
        if X_train.shape[1] > 2000:
            print("Large feature space detected. Limiting features to 2000.")
            X_train = X_train.iloc[:, :2000]
            X_test = X_test.iloc[:, :2000]

        feature_names = X_train.columns.tolist()

        # Dataset report for dataset distribution analysis
        df_processed_train = X_train.copy()
        df_processed_train[target] = y_train
        dataset_report = analyze_dataset(df_processed_train, target)

        # --------------------------------
        # 6. SMOTE ONLY on X_train
        # --------------------------------
        X_train_resampled, y_train_resampled = fix_class_imbalance(X_train, y_train)

        # --------------------------------
        # 7. Scale features (Fit ONLY on X_train)
        # --------------------------------
        X_train_scaled, scaler = fit_scale_features(X_train_resampled)
        X_test_scaled = transform_scale_features(X_test, scaler)

        # --------------------------------
        # 8. Feature Alignment (DataFrames)
        # --------------------------------
        X_train_final = pd.DataFrame(X_train_scaled, columns=feature_names)
        X_test_final = pd.DataFrame(X_test_scaled, columns=feature_names)

        # --------------------------------
        # Train Random Forest
        # --------------------------------
        rf_model = tune_random_forest(X_train_final, y_train_resampled, X_test_final, y_test)
        rf_metrics = analyze_model(rf_model, X_test_final, y_test)

        best_model = rf_model
        best_metrics = rf_metrics

        # External model evaluation
        models_folder = os.path.join(os.path.dirname(__file__), "models")
        if not os.path.exists(models_folder):
            models_folder = "models"

        if os.path.exists(models_folder):
            for file in os.listdir(models_folder):
                if file.endswith(".pkl"):
                    model_path = os.path.join(models_folder, file)
                    try:
                        ext_model = joblib.load(model_path)
                        ext_metrics = analyze_model(ext_model, X_test_final, y_test)
                        if ext_metrics.get("accuracy", 0) > best_metrics.get("accuracy", 0):
                            best_metrics = ext_metrics
                            best_model = ext_model
                    except Exception as e:
                        print(f"Skipping {file}: {e}")

        # Feature Importance
        feature_importance_calculated = False
        top_features = {}
        if hasattr(best_model, "feature_importances_"):
            try:
                importance = pd.Series(
                    best_model.feature_importances_,
                    index=feature_names
                ).sort_values(ascending=False)
                top_features = importance.head(10).to_dict()
                feature_importance_calculated = True
            except Exception as e:
                print("Feature importance extraction error:", e)

        if not top_features:
            try:
                correlations = df_processed_train.corr(numeric_only=True)[target].abs().sort_values(ascending=False)
                top_features = correlations.drop(target, errors='ignore').head(10).to_dict()
                feature_importance_calculated = bool(top_features)
            except Exception:
                top_features = {}

        # --------------------------------
        # SHAP Explainability
        # --------------------------------
        shap_values = None
        sample_data = None

        try:
            max_samples = min(100, len(X_test_final))
            sample_data = X_test_final.iloc[:max_samples].copy()

            if hasattr(best_model, "feature_importances_"):
                explainer = shap.TreeExplainer(best_model)
                shap_raw = explainer.shap_values(sample_data)

                if isinstance(shap_raw, list):
                    shap_raw = shap_raw[0]

                if isinstance(shap_raw, np.ndarray) and len(shap_raw.shape) == 3:
                    shap_raw = shap_raw[:, :, 0]

                if isinstance(shap_raw, np.ndarray) and shap_raw.shape[1] == sample_data.shape[1]:
                    shap_values = shap_raw.tolist()
                elif isinstance(shap_raw, np.ndarray):
                    shap_values = shap_raw[:, :sample_data.shape[1]].tolist()
        except Exception as e:
            print("SHAP analysis error:", e)
            shap_values = None
            sample_data = None

        # --------------------------------
        # 9. Dataset Drift Detection (BEFORE issues & recommendations)
        # --------------------------------
        try:
            drift_score, drift_features, drift_scores = detect_dataset_drift(X_train_final, X_test_final)
        except Exception as e:
            print("Drift detection error:", e)
            drift_score = 0.0
            drift_features = []
            drift_scores = {}

        # --------------------------------
        # 10. Issue Detection (Passing drift_features)
        # --------------------------------
        issues = detect_issues(dataset_report, best_metrics, drift_features=drift_features)

        # --------------------------------
        # 11. Recommendations
        # --------------------------------
        recommendations = generate_recommendations(
            dataset_report,
            best_metrics,
            drift_features=drift_features,
            feature_importance_calculated=feature_importance_calculated
        )

        # --------------------------------
        # Failure Risk Score
        # --------------------------------
        risk = calculate_failure_risk(best_metrics, dataset_report)

        return {
            "dataset_type": "tabular",
            "problem_type": problem_type,
            "target_column": target,
            "metrics": best_metrics,
            "risk": risk,
            "issues": issues,
            "recommendations": recommendations,
            "top_features": top_features,
            "shap_values": shap_values,
            "sample_data": sample_data.to_dict(orient="records") if sample_data is not None else None,
            "drift_score": drift_score,
            "drift_features": drift_features,
            "drift_scores": drift_scores
        }