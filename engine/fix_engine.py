from imblearn.over_sampling import SMOTE
from sklearn.preprocessing import StandardScaler


def fix_class_imbalance(X, y):

    # If too many features, skip SMOTE
    if X.shape[1] > 1000:
        print("Skipping SMOTE (too many features)")
        return X, y

    try:
        sm = SMOTE(random_state=42)
        X_resampled, y_resampled = sm.fit_resample(X, y)
        return X_resampled, y_resampled
    except:
        return X, y


def scale_features(X):

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    return X_scaled