import pandas as pd
import joblib
import os
import optuna
import shap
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
from engine.fix_engine import fix_class_imbalance, scale_features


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

    return text_cols[0]


# -------------------------------
# Hyperparameter tuning
# -------------------------------
def tune_random_forest(X_train, y_train, X_test, y_test):

    def objective(trial):

        params = {
            "n_estimators": trial.suggest_int("n_estimators", 50, 120),
            "max_depth": trial.suggest_int("max_depth", 3, 10),
        }

        model = RandomForestClassifier(**params, n_jobs=-1)

        model.fit(X_train, y_train)

        preds = model.predict(X_test)

        return accuracy_score(y_test, preds)

    study = optuna.create_study(direction="maximize")

    study.optimize(objective, n_trials=5)

    best_params = study.best_params

    best_model = RandomForestClassifier(**best_params, n_jobs=-1)

    best_model.fit(X_train, y_train)

    return best_model


# -------------------------------
# Detect ML Issues
# -------------------------------
def detect_issues(dataset_report, model_metrics):

    issues = []

    class_dist = dataset_report["class_distribution"]
    total = sum(class_dist.values())

    if max(class_dist.values()) / total > 0.65:
        issues.append("Dataset class imbalance detected")

    if model_metrics["accuracy"] < 0.85:
        issues.append("Model accuracy could be improved")

    if model_metrics["precision"] < model_metrics["recall"]:
        issues.append("Precision lower than recall (possible false positives)")

    issues.append("Feature importance analysis recommended")

    return issues


# -------------------------------
# Detect ML problem type
# -------------------------------
def detect_problem_type(y):

    unique_values = len(set(y))

    if y.dtype in ["int64", "float64"] and unique_values > 20:
        return "regression"

    if unique_values == 2:
        return "binary_classification"

    return "multiclass_classification"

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

    # fallback → last column
    return df.columns[-1]



def detect_dataset_drift(train_data, new_data):

    drift_scores = {}

    for col in train_data.columns:

        try:
            stat, p_value = ks_2samp(train_data[col], new_data[col])

            drift_scores[col] = p_value

        except:
            pass

    drift_features = [k for k, v in drift_scores.items() if v < 0.05]

    drift_score = len(drift_features) / len(train_data.columns)

    return drift_score, drift_features, drift_scores
# -------------------------------
# Main Pipeline
# -------------------------------
def main(df):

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
        y = df[target]

        if y.dtype == "object":
            y = y.astype("category").cat.codes

        vectorizer = TfidfVectorizer(max_features=5000)

        X = vectorizer.fit_transform(X)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        model = LogisticRegression(max_iter=200)

        model.fit(X_train, y_train)

        metrics = analyze_model(model, X_test, y_test)

        dataset_report = {
            "class_distribution": y.value_counts().to_dict()
        }

        issues = detect_issues(dataset_report, metrics)

        risk = calculate_failure_risk(metrics, dataset_report)

        recommendations = generate_recommendations(dataset_report, metrics)

        return {
            "dataset_type": "text",
            "metrics": metrics,
            "risk": risk,
            "issues": issues,
            "recommendations": recommendations,
            "top_features": {},
            "shap_values": None,
            "sample_data": None
        }

    # ===========================
    # TABULAR DATASET PIPELINE
    # ===========================
    else:

        X = df.drop(columns=[target])
        y = df[target]

        # Convert labels to numeric
        le = LabelEncoder()
        y = le.fit_transform(y)

        problem_type = detect_problem_type(y)

        print("Detected Problem Type:", problem_type)

        # Handle missing values
        num_cols = X.select_dtypes(include=["int64", "float64"]).columns
        cat_cols = X.select_dtypes(include=["object"]).columns

        num_imputer = SimpleImputer(strategy="median")
        X[num_cols] = num_imputer.fit_transform(X[num_cols])

        cat_imputer = SimpleImputer(strategy="most_frequent")
        X[cat_cols] = cat_imputer.fit_transform(X[cat_cols])

        # Encode categorical features
        X = pd.get_dummies(X, drop_first=True)

        # limit number of features
        if X.shape[1] > 2000:
            X = X.iloc[:, :2000]

        feature_names = X.columns

        df_processed = X.copy()
        df_processed[target] = y

        dataset_report = analyze_dataset(df_processed, target)

        # Fix imbalance
        X, y = fix_class_imbalance(X, y)

        # Scale features
        X = scale_features(X)
        # Restore feature names for SHAP
        X = pd.DataFrame(X, columns=feature_names)
        # DEBUG: check dataset size used for training
        print("Original dataset shape:", df.shape)
        print("Final training shape:", X.shape)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        # Train model
        rf_model = tune_random_forest(X_train, y_train, X_test, y_test)

        rf_metrics = analyze_model(rf_model, X_test, y_test)

        best_model = rf_model
        best_metrics = rf_metrics

        # Load external models
        models_folder = "models"

        for file in os.listdir(models_folder):

            if file.endswith(".pkl"):

                model_path = os.path.join(models_folder, file)

                try:
                    model = joblib.load(model_path)

                    metrics = analyze_model(model, X_test, y_test)

                    if metrics["accuracy"] > best_metrics["accuracy"]:
                        best_metrics = metrics
                        best_model = model

                except:
                    pass

        # Feature importance
        if hasattr(best_model, "feature_importances_"):

            importance = pd.Series(
                best_model.feature_importances_,
                index=feature_names
            ).sort_values(ascending=False)

            top_features = importance.head(10).to_dict()

        else:
            correlations = df_processed.corr()[target].abs().sort_values(ascending=False)

            top_features = correlations.drop(target).head(10).to_dict()

        issues = detect_issues(dataset_report, best_metrics)

        risk = calculate_failure_risk(best_metrics, dataset_report)

        recommendations = generate_recommendations(dataset_report, best_metrics)

        # SHAP Explainability
        shap_values = None
        sample_data = None

        try:

            explainer = shap.TreeExplainer(best_model)

            shap_values = explainer.shap_values(X_test[:100])
            # Handle multiclass SHAP output
            if isinstance(shap_values, list):
                shap_values = shap_values[0]
            # multiclass fix
            if isinstance(shap_values, list):
                shap_values = shap_values[0]

            # feature mismatch fix
            if shap_values.shape[1] != X_test.shape[1]:
                shap_values = shap_values[:, :X_test.shape[1]]

        except Exception as e:
            print("SHAP error:", e)
        drift_score, drift_features,drift_scores = detect_dataset_drift(X_train, X_test)
        return {
            "dataset_type": "tabular",
            "metrics": best_metrics,
            "risk": risk,
            "issues": issues,
            "recommendations": recommendations,
            "top_features": top_features,
            "shap_values": shap_values,
            "sample_data": sample_data,
            "drift_score": drift_score,
            "drift_features": drift_features,
            "drift_scores": drift_scores
        }