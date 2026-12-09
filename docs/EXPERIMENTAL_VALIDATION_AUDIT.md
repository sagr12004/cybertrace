# FinTrace Experimental Validation Audit

**Status:** Source-level audit in progress  
**Target branch:** `main`  
**Scope:** ML dataset generation, feature extraction, model training, inference, and stored evaluation report  
**Important:** This document records code-inspection findings. No benchmark was executed or independently reproduced as part of this audit.

## 1. Executive summary

The current repository contains a useful synthetic ATM candidate-ranking prototype, but its stored benchmark is not yet a reproducible end-to-end experiment. The main issue is a mismatch between the training and evaluation scripts: the evaluator reports a 150-case split of 97/22/31 but loads a pre-existing model; the training script separately trains on 91 cases from a 140-case dataset.

The synthetic labels are generated from factors that overlap with model inputs. As a result, strong ranking metrics demonstrate recovery of the simulator's own scoring rule, not validated prediction of real-world cash-out behaviour.

## 2. Verified source-level findings

| ID | Finding | Evidence in repository | Research impact |
|---|---|---|---|
| F-01 | Training/evaluation split mismatch | `ml/train_ranker.py` generates 140 cases and uses 65% = 91 training cases. `ml/evaluate.py` generates 150 cases, reports 97/22/31, and loads an existing model without fitting on those 97 cases. | The stored evaluation split does not identify the training provenance of the evaluated model. |
| F-02 | Metadata supports 91 training cases | `ml/models/model_metadata.json` records 1,456 training samples. The dataset has 16 candidates per case; 1,456 / 16 = 91. | Consistent with F-01; not consistent with 97 cases × 16 candidates = 1,552 rows. |
| F-03 | Synthetic labels overlap with features | `ml/dataset.py` selects the designated ATM using proximity, CCTV vulnerability, historical fraud count, and Gaussian noise. `ml/features.py` exposes incident distance, CCTV vulnerability, historical count, and a density feature derived from historical count. | Circularity / target-construction bias; benchmark primarily tests whether the model learns the simulator rule. |
| F-04 | Random baseline is not reproducibly seeded | `ml/evaluate.py` calls `random.shuffle` for each random baseline case without setting a dedicated seed in the evaluation routine. | Random baseline can vary between runs. |
| F-05 | Velocity feature does not measure actual speed in this dataset | `ml/features.py` sets `velocity_rapid = 1` whenever at least two transactions exist. `ml/dataset.py` generates 2–4 transactions for every case. | The feature is constant for generated cases and does not distinguish rapid from slow transfer sequences. |
| F-06 | Incident and branch distances are redundant in synthetic data | `ml/dataset.py` sets `suspectedBranchArea` to the same incident area used to generate `incidentLat` / `incidentLng`. | The two distance features are effectively duplicate signals in this benchmark. |
| F-07 | Lead-time model is trained but not used by current CLI inference | `ml/train_ranker.py` trains and exports `hazard_model`; `ml/predict.py` does not call it and instead returns fixed probability values based on `rapidVelocity`. | Do not claim current CLI uses the random-forest hazard model or that lead-time prediction has been evaluated. |
| F-08 | Static historical fallback is a potential provenance issue | `ml/features.py` falls back to `historicalFraudIncidentCount` when no pre-cutoff withdrawal records are found. | Need to establish when and how this static value would be known in a real deployment. |
| F-09 | Statistical significance is not tested | `ml/evaluate.py` compares point metrics and uses assertions; it does not calculate confidence intervals or a significance test. | The report's “statistically outperforms” verdict is unsupported. |
| F-10 | Stored report is not an independent reproduction | `ml/evaluation_report.json` is a saved artifact dated 2026-09-26; source inspection alone cannot establish which exact pickle/model hash generated it. | Keep results labelled as stored, provisional metrics until clean rerun. |

## 3. Stored metrics: provisional only

The checked-in `ml/evaluation_report.json` records the following metrics for its 31-case test set:

| Method | P@1 | P@3 | P@5 | MRR | Mean rank |
|---|---:|---:|---:|---:|---:|
| Random baseline | 0.00% | 12.90% | 38.71% | 0.1785 | 8.00 |
| Spatial proximity | 16.13% | 51.61% | 74.19% | 0.4312 | 3.39 |
| Historical hotspot | 58.06% | 83.87% | 96.77% | 0.7172 | 2.03 |
| Stored ML ranker | 67.74% | 100.00% | 100.00% | 0.8280 | 1.39 |

These values are transcribed from the checked-in JSON file. They have not been reproduced during this audit and should not be described as validated or statistically significant.

## 4. Required work before publication

1. Make training and evaluation consume the same generated dataset and one explicit chronological split object.
2. Train the ranker only on the training partition; use validation data only for model selection/calibration decisions; evaluate once on the untouched test partition.
3. Export metadata containing dataset seed, case counts, split boundaries, feature schema version, package versions, and model artifact hash.
4. Seed the random baseline independently and record the seed.
5. Correct the velocity feature to calculate actual transaction-time intervals and define the threshold in advance.
6. Avoid duplicating incident and branch distance when the source locations are identical; alternatively document why both are meaningful when independent coordinates exist.
7. Design a less circular synthetic label mechanism or add an independently sourced, appropriately governed dataset. Keep synthetic results explicitly separate from real-world validation.
8. Either connect the trained lead-time classifier to inference and evaluate it with suitable held-out metrics, or label current displayed time probabilities as heuristic and do not claim learned hazard prediction.
9. Add repeated-seed experiments, confidence intervals, and a pre-specified statistical comparison if making comparative performance claims.
10. Re-run all experiments from a clean environment and preserve the generated report, configuration, model hash, and exact command output.

## 5. Current research claims to avoid

- “Production-ready model.”
- “Statistically significant improvement.”
- “Leakage-free evaluation” without a complete feature-availability audit.
- “100% detection accuracy” based on Precision@3 or Precision@5.
- “81-minute predicted lead time”; 81 minutes is a simulator-generated median in the stored report.
- “Random-forest lead-time predictions” in the current CLI response; current inference uses fixed heuristics.

## 6. Scope and safety

The project is an investigative decision-support prototype. Candidate scores are not proof of wrongdoing and must not automatically trigger account freezes, enforcement action, or other consequential decisions. Any use with real personal or financial data requires appropriate authorization, privacy controls, access restrictions, retention limits, and human review.
