import os
import sys

backend_dir = os.path.join(os.path.dirname(__file__), "backend")
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from main_pipeline import (
    main,
    detect_issues,
    generate_recommendations,
    detect_dataset_drift,
    detect_dataset_type,
    detect_text_column,
    tune_random_forest,
    detect_problem_type,
    detect_target_column
)

__all__ = [
    "main",
    "detect_issues",
    "generate_recommendations",
    "detect_dataset_drift",
    "detect_dataset_type",
    "detect_text_column",
    "tune_random_forest",
    "detect_problem_type",
    "detect_target_column"
]