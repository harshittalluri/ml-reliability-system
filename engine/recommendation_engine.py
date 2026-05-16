def generate_recommendations(dataset_report, model_metrics):

    recommendations = []

    # Check imbalance
    class_dist = dataset_report["class_distribution"]
    ratio = max(class_dist.values()) / min(class_dist.values())

    if ratio > 2:
        recommendations.append("Apply SMOTE to balance dataset")

    # Check accuracy
    if model_metrics["accuracy"] < 0.75:
        recommendations.append("Try more complex model like XGBoost")

    # Check recall
    if model_metrics["recall"] < 0.6:
        recommendations.append("Improve recall using hyperparameter tuning")

    # General suggestion
    recommendations.append("Perform feature importance analysis")

    return recommendations