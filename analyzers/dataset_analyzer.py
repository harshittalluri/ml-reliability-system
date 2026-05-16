import pandas as pd

def analyze_dataset(df, target_column):

    report = {}

    # check target column exists
    if target_column not in df.columns:
        raise ValueError(
            f"Target column '{target_column}' not found. "
            f"Available columns: {list(df.columns)}"
        )

    # class distribution
    report["class_distribution"] = df[target_column].value_counts().to_dict()

    # missing values
    report["missing_values"] = df.isnull().sum().to_dict()

    # dataset size
    report["num_rows"] = df.shape[0]
    report["num_features"] = df.shape[1] - 1

    return report