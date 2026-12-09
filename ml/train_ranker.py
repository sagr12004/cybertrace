"""FinTrace candidate-ranker training pipeline.

Trains only on the chronological training partition. Validation is used for
model diagnostics; the final test partition is reserved for evaluate.py.
"""

import os
import sys
import json
import pickle
import hashlib
import datetime

import numpy as np
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import brier_score_loss

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from features import extract_features, FEATURE_NAMES
from dataset import (
    generate_synthetic_benchmark_dataset,
    chronological_split,
    DEFAULT_NUM_CASES,
    DEFAULT_DATASET_SEED,
)

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODELS_DIR, exist_ok=True)
MODEL_VERSION = "1.5.0-research"


def build_candidate_matrix(cases):
    """Build candidate-level rows while retaining one positive per complaint."""
    X, y, groups = [], [], []
    for case in cases:
        complaint = case["complaint"]
        for candidate in case["candidates"]:
            X.append(
                extract_features(
                    complaint,
                    candidate,
                    case["transactions"],
                    case["historicalSnapshot"],
                    cutoff_time=case["cutoffTime"],
                )
            )
            y.append(int(candidate["id"] == case["trueAtmId"]))
            groups.append(complaint["id"])
    return np.asarray(X, dtype=float), np.asarray(y, dtype=int), groups


def _lead_time_bucket(minutes):
    if minutes <= 30:
        return 0
    if minutes <= 60:
        return 1
    if minutes <= 180:
        return 2
    return 3


def train_and_export(dataset=None, seed=DEFAULT_DATASET_SEED):
    """Train and export using the same dataset object later passed to evaluation."""
    if dataset is None:
        dataset = generate_synthetic_benchmark_dataset(
            num_cases=DEFAULT_NUM_CASES, seed=seed
        )

    train_cases, val_cases, test_cases = chronological_split(dataset)
    if not train_cases or not val_cases or not test_cases:
        raise ValueError("Dataset must contain non-empty train, validation, and test partitions.")

    X_train, y_train, _ = build_candidate_matrix(train_cases)
    X_val, y_val, _ = build_candidate_matrix(val_cases)

    if len(np.unique(y_train)) != 2:
        raise ValueError("Training partition must contain both positive and negative labels.")

    base_gbm = GradientBoostingClassifier(
        n_estimators=80,
        learning_rate=0.08,
        max_depth=4,
        subsample=0.85,
        random_state=seed,
    )
    calibrated_ranker = CalibratedClassifierCV(
        estimator=base_gbm, cv=3, method="sigmoid"
    )
    calibrated_ranker.fit(X_train, y_train)

    val_probs = calibrated_ranker.predict_proba(X_val)[:, 1]
    val_brier = float(brier_score_loss(y_val, val_probs))

    # Retained for compatibility with the existing model bundle. Its current
    # CLI inference path does not use this model; no predictive claim is made.
    X_hazard, y_hazard = [], []
    for case in train_cases:
        candidate = next(
            item for item in case["candidates"]
            if item["id"] == case["trueAtmId"]
        )
        X_hazard.append(
            extract_features(
                case["complaint"], candidate, case["transactions"],
                case["historicalSnapshot"], cutoff_time=case["cutoffTime"]
            )
        )
        y_hazard.append(_lead_time_bucket(case["complaint"]["actualLeadTimeMinutes"]))
    hazard_model = RandomForestClassifier(
        n_estimators=40, max_depth=3, random_state=seed
    )
    hazard_model.fit(np.asarray(X_hazard, dtype=float), np.asarray(y_hazard, dtype=int))
    base_gbm.fit(X_train, y_train)
    bundle = {
            
        "ranker": calibrated_ranker,
        "base_gbm": base_gbm,
        "hazard_model": hazard_model,
        "feature_names": FEATURE_NAMES,
        "exported_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "version": MODEL_VERSION,
        "dataset_seed": seed,
        "dataset_cases": len(dataset),
        "split_cases": {
            "train": len(train_cases),
            "validation": len(val_cases),
            "test": len(test_cases),
        },
    }

    bundle_path = os.path.join(MODELS_DIR, "ranker_pipeline.pkl")
    with open(bundle_path, "wb") as handle:
        pickle.dump(bundle, handle)

    with open(bundle_path, "rb") as handle:
        model_sha256 = hashlib.sha256(handle.read()).hexdigest()

    importances = base_gbm.feature_importances_
    ranked_importances = sorted(
        zip(FEATURE_NAMES, importances), key=lambda item: item[1], reverse=True
    )
    metadata = {
        "model_name": "FinTrace-Synthetic-Candidate-Ranker",
        "version": MODEL_VERSION,
        "algorithm": "GradientBoostingClassifier + sigmoid probability calibration",
        "trained_date_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "dataset": {
            "generator": "synthetic_bengaluru_atm_v1",
            "seed": seed,
            "total_cases": len(dataset),
            "train_cases": len(train_cases),
            "validation_cases": len(val_cases),
            "test_cases_reserved": len(test_cases),
            "candidates_per_case": len(dataset[0]["candidates"]),
        },
        "training_samples": int(X_train.shape[0]),
        "training_positive_cases": int(np.sum(y_train)),
        "feature_count": len(FEATURE_NAMES),
        "features": FEATURE_NAMES,
        "top_features": [
            {"feature": name, "importance_pct": round(float(value) * 100, 2)}
            for name, value in ranked_importances
        ],
        "validation_brier_score": round(val_brier, 6),
        "model_sha256": model_sha256,
        "lead_time_model": {
            "trained": True,
            "used_by_current_cli": False,
            "note": "Retained in bundle for compatibility; not evaluated as an active inference component.",
        },
        "status": "Research prototype; synthetic data only; not validated for operational use",
    }
    metadata_path = os.path.join(MODELS_DIR, "model_metadata.json")
    with open(metadata_path, "w", encoding="utf-8") as handle:
        json.dump(metadata, handle, indent=2)

    # Preserve the legacy JSON fallback format for existing consumers.
    # These weights are feature-importance proxies, not a faithful export of
    # the calibrated tree ensemble; the metadata makes this limitation explicit.
    standalone_weights = {
        "feature_weights": {name: float(value) for name, value in ranked_importances},
        "intercept": 0.0,
        "feature_means": [float(value) for value in np.mean(X_train, axis=0)],
        "feature_stds": [
            float(value) if value > 1e-6 else 1.0
            for value in np.std(X_train, axis=0)
        ],
        "version": MODEL_VERSION,
        "approximation": True,
        "note": "Feature-importance proxy; not equivalent to the calibrated tree model.",
    }
    with open(os.path.join(MODELS_DIR, "standalone_weights.json"), "w", encoding="utf-8") as handle:
        json.dump(standalone_weights, handle, indent=2)

    print(
        "Training complete: "
        f"{len(train_cases)} train / {len(val_cases)} validation / "
        f"{len(test_cases)} untouched test cases"
    )
    print(f"Training rows: {len(X_train)} | Validation Brier: {val_brier:.6f}")
    print(f"Model SHA-256: {model_sha256}")
    return metadata


if __name__ == "__main__":
    train_and_export()
