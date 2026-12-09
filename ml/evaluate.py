"""FinTrace chronological synthetic benchmark evaluation.

This script creates one deterministic dataset, trains on its chronological
training partition, uses validation for diagnostics, and evaluates once on
the held-out final partition. Results describe simulator behaviour only.
"""

import os
import sys
import json
import pickle
import random
import hashlib
import datetime

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from features import extract_features, haversine_distance
from dataset import (
    generate_synthetic_benchmark_dataset,
    chronological_split,
    DEFAULT_NUM_CASES,
    DEFAULT_DATASET_SEED,
)
from train_ranker import train_and_export, build_candidate_matrix

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
BUNDLE_PATH = os.path.join(MODELS_DIR, "ranker_pipeline.pkl")
REPORT_PATH = os.path.join(os.path.dirname(__file__), "evaluation_report.json")
BASELINE_SEED = 2026


def evaluate_suite():
    seed = DEFAULT_DATASET_SEED
    dataset = generate_synthetic_benchmark_dataset(
        num_cases=DEFAULT_NUM_CASES, seed=seed
    )
    train_cases, val_cases, test_cases = chronological_split(dataset)

    # Crucially, fit the model from the training partition of this exact dataset.
    metadata = train_and_export(dataset=dataset, seed=seed)
    with open(BUNDLE_PATH, "rb") as handle:
        bundle = pickle.load(handle)
    ranker = bundle["ranker"]

    methods = {
        "Random Baseline": [],
        "Proximity Baseline": [],
        "Historical Hotspot Baseline": [],
        "FinTrace ML Ranker": [],
    }
    candidate_probabilities = []
    candidate_labels = []
    random_baseline_rng = random.Random(BASELINE_SEED)

    for case in test_cases:
        complaint = case["complaint"]
        candidates = case["candidates"]
        true_atm_id = case["trueAtmId"]
        cutoff = case["cutoffTime"]
        history = case["historicalSnapshot"]
        transactions = case["transactions"]

        shuffled = list(candidates)
        random_baseline_rng.shuffle(shuffled)
        methods["Random Baseline"].append(
            [item["id"] for item in shuffled].index(true_atm_id) + 1
        )

        incident_lat = complaint.get("incidentLat", 12.9352)
        incident_lng = complaint.get("incidentLng", 77.6245)
        proximity_order = sorted(
            candidates,
            key=lambda item: haversine_distance(
                incident_lat, incident_lng, item["latitude"], item["longitude"]
            ),
        )
        methods["Proximity Baseline"].append(
            [item["id"] for item in proximity_order].index(true_atm_id) + 1
        )

        def historical_score(candidate):
            prior = sum(
                1 for withdrawal in history
                if withdrawal.get("atmId") == candidate["id"]
                and withdrawal.get("timestamp", "") <= cutoff
            )
            return prior + candidate.get("historicalFraudIncidentCount", 0) * 0.1

        historical_order = sorted(
            candidates, key=historical_score, reverse=True
        )
        methods["Historical Hotspot Baseline"].append(
            [item["id"] for item in historical_order].index(true_atm_id) + 1
        )

        feature_rows = [
            extract_features(
                complaint, candidate, transactions, history, cutoff_time=cutoff
            )
            for candidate in candidates
        ]
        probabilities = ranker.predict_proba(np.asarray(feature_rows, dtype=float))[:, 1]
        ranked = sorted(
            zip(candidates, probabilities),
            key=lambda pair: float(pair[1]),
            reverse=True,
        )
        methods["FinTrace ML Ranker"].append(
            [pair[0]["id"] for pair in ranked].index(true_atm_id) + 1
        )
        candidate_probabilities.extend(float(value) for value in probabilities)
        candidate_labels.extend(
            int(candidate["id"] == true_atm_id) for candidate in candidates
        )

    k_values = [1, 3, 5, 10, 15]
    results = {}
    for method, ranks in methods.items():
        rank_array = np.asarray(ranks, dtype=float)
        results[method] = {
            **{
                f"Precision@{k}": round(float(np.mean(rank_array <= k)), 4)
                for k in k_values
            },
            "MRR": round(float(np.mean(1.0 / rank_array)), 4),
            "MeanRank": round(float(np.mean(rank_array)), 4),
            "test_cases": int(len(rank_array)),
        }

    brier = float(np.mean(
        (np.asarray(candidate_probabilities) - np.asarray(candidate_labels)) ** 2
    ))
    results["FinTrace ML Ranker"]["BrierScore"] = round(brier, 6)

    simulator_lead_times = np.asarray(
        [case["complaint"]["actualLeadTimeMinutes"] for case in test_cases],
        dtype=float,
    )
    lead_time_summary = {
        "summary_type": "simulator_generated_labels_not_model_predictions",
        "median_minutes": float(np.median(simulator_lead_times)),
        "p25_minutes": float(np.percentile(simulator_lead_times, 25)),
        "p75_minutes": float(np.percentile(simulator_lead_times, 75)),
        "min_minutes": float(np.min(simulator_lead_times)),
        "max_minutes": float(np.max(simulator_lead_times)),
    }

    with open(BUNDLE_PATH, "rb") as handle:
        model_sha256 = hashlib.sha256(handle.read()).hexdigest()

    report = {
        "project": "FinTrace",
        "evaluation_protocol": (
            "Chronological holdout: fit on training cases, use validation for "
            "diagnostics, evaluate once on the final test cases"
        ),
        "data_scope": "Synthetic Bengaluru ATM simulator; not real financial data",
        "dataset": {
            "generator": "synthetic_bengaluru_atm_v1",
            "seed": seed,
            "total_cases": len(dataset),
            "train_cases": len(train_cases),
            "validation_cases": len(val_cases),
            "test_cases": len(test_cases),
            "candidates_per_case": len(dataset[0]["candidates"]),
        },
        "random_baseline_seed": BASELINE_SEED,
        "model": {
            "version": metadata["version"],
            "sha256": model_sha256,
            "training_samples": metadata["training_samples"],
        },
        "evaluation_timestamp_utc": datetime.datetime.now(
            datetime.timezone.utc
        ).isoformat(),
        "benchmarks": results,
        "simulator_lead_time_summary": lead_time_summary,
        "interpretation": (
            "Descriptive metrics on one synthetic run. Synthetic labels share "
            "construction factors with model inputs; no real-world validity or "
            "statistical significance is established."
        ),
        "statistical_significance_tested": False,
    }

    with open(REPORT_PATH, "w", encoding="utf-8") as handle:
        json.dump(report, handle, indent=2)

    print(json.dumps(report, indent=2))
    print(f"Evaluation report saved to: {REPORT_PATH}")
    return report


if __name__ == "__main__":
    evaluate_suite()
