def calculate_failure_risk(model_metrics, dataset_report):

    accuracy = model_metrics["accuracy"]

    class_counts = dataset_report["class_distribution"]
    imbalance_ratio = max(class_counts.values()) / min(class_counts.values())

    # Simple risk formula
    risk_score = (1 - accuracy) + (imbalance_ratio / 10)

    if risk_score > 1:
        risk_score = 1

    return round(risk_score, 2)