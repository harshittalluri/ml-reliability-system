def generate_recommendations(
    dataset_report,
    model_metrics,
    drift_features=None,
    feature_importance_calculated=False
):
    recommendations = []

    # Check class imbalance
    class_dist = dataset_report.get("class_distribution", {})
    if class_dist and len(class_dist) >= 2:
        min_count = min(class_dist.values())
        max_count = max(class_dist.values())
        if min_count > 0 and (max_count / min_count) > 2:
            recommendations.append("Apply SMOTE to balance dataset")

    # Check accuracy
    if model_metrics.get("accuracy", 1.0) < 0.75:
        recommendations.append("Try more complex model like XGBoost")

    # Check recall
    if model_metrics.get("recall", 1.0) < 0.6:
        recommendations.append("Improve recall using hyperparameter tuning")

    # Check dataset drift
    if drift_features:
        recommendations.append(
            f"Investigate distribution changes in {', '.join(drift_features)}"
        )

    # Feature importance check: do NOT recommend feature importance if already calculated
    if not feature_importance_calculated and not recommendations:
        # Only if feature importance was NOT calculated and there's a need
        pass

    return recommendations

