import numpy as np
import pandas as pd
from imblearn.over_sampling import SMOTE
from sklearn.preprocessing import StandardScaler


def fix_class_imbalance(X, y):
    """
    Applies SMOTE to balance classes on training data.
    Includes safety checks for high dimensions, small dataset sample size,
    and single-class/regression targets.
    """
    # Safety check: high dimensionality or large matrix size
    if X.shape[1] > 1000 or (X.shape[0] * X.shape[1]) > 500000:
        print("Skipping SMOTE: Dataset dimensions are too large.")
        return X, y

    # Safety check: dataset size and class counts
    y_series = pd.Series(y)
    class_counts = y_series.value_counts()

    if len(class_counts) < 2:
        print("Skipping SMOTE: Target has fewer than 2 classes.")
        return X, y

    min_class_samples = class_counts.min()
    if min_class_samples <= 1:
        print("Skipping SMOTE: Minority class has fewer than 2 samples.")
        return X, y

    try:
        # Dynamically set k_neighbors based on minority class count
        k_neighbors = min(5, min_class_samples - 1)
        sm = SMOTE(random_state=42, k_neighbors=k_neighbors)
        X_resampled, y_resampled = sm.fit_resample(X, y)
        return X_resampled, y_resampled
    except Exception as e:
        print(f"Skipping SMOTE due to error: {e}")
        return X, y


def fit_scale_features(X_train):
    """
    Fits a StandardScaler on X_train and returns the scaled X_train array and fitted scaler.
    """
    scaler = StandardScaler()
    scaled_X_train = scaler.fit_transform(X_train)
    return scaled_X_train, scaler


def transform_scale_features(X_test, scaler):
    """
    Transforms X_test using an already fitted scaler.
    """
    if scaler is None:
        return X_test
    scaled_X_test = scaler.transform(X_test)
    return scaled_X_test


def scale_features(X):
    """
    Legacy helper function for single dataset scaling.
    """
    scaler = StandardScaler()
    return scaler.fit_transform(X)