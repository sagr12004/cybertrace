# FinTrace Experimental Validation Audit

**Status:** Source-level audit completed; runtime reproduction pending  
**Target branch:** `main`  
**Scope:** ML dataset generation, feature extraction, model training, inference, and stored evaluation report  
**Important:** This document records code-inspection findings. No benchmark was executed or independently reproduced as part of this audit.

## 1. Executive summary

The original repository contained a training/evaluation mismatch. The code has now been revised so both scripts use one deterministic 150-case dataset and the same chronological 97/22/31 split. The evaluator trains a fresh model on the 97 training cases before evaluating on the 31 held-out cases. Runtime execution and independent reproduction are still pending.

The synthetic labels are generated from factors that overlap with model inputs. As a result, strong ranking metrics demonstrate recovery of the simulator's own scoring rule, not validated prediction of real-world cash-out behaviour.

## 2. Verified source-level findings

| ID | Finding | Evidence in repository | Research impact |
|---|---|---|---|
| F-01 | Training/evaluation split mismatch | Corrected in code: both scripts now use the shared 150-case generator and chronological 97/22/31 split; the evaluator calls training on that exact dataset before test evaluation. | Runtime verification remains pending. |
| F-02 | Legacy model metadata | The checked-in pickle and metadata remain from the prior 91-case training run until `py ml/evaluate.py` is executed. The revised training script will regenerate metadata with 97 training cases and 1,552 candidate rows. | Do not use legacy model artifacts with the revised source code. |
| F-03 | Synthetic labels overlap with features | `ml/dataset.py` selects the designated ATM using proximity, CCTV vulnerability, historical fraud count, and Gaussian noise. `ml/features.py` exposes incident distance, CCTV vulnerability, historical count, and a density feature derived from historical count. | Circularity / target-construction bias; benchmark primarily tests whether the model learns the simulator rule. |
| F-04 | Random baseline is not reproducibly seeded | Corrected in code: evaluation now uses a dedicated `random.Random(2026)` instance. | Exact run remains pending. |
| F-05 | Velocity feature did not measure actual speed | Corrected in code: the feature is derived from sorted transaction timestamps and a ten-minute inter-hop threshold; timezone-aware and naive timestamps are normalised to UTC for comparison. | Unit/runtime tests still required. |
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

## 4. Implemented code changes

1. Added shared dataset defaults and a reusable chronological split helper (150 cases; 97 train, 22 validation, 31 test).
2. Changed evaluation to train on the same dataset/split it evaluates, rather than loading an unrelated old model.
3. Added dataset seed, split counts, candidate count, training row count, and model SHA-256 to generated metadata/report.
4. Added a dedicated random-baseline seed.
5. Derived transaction velocity from actual timestamp gaps with a documented ten-minute threshold.
6. Removed the derived historical-count fallback for the cash-out density feature; it now defaults to zero unless an explicit cluster-density field is supplied.
7. Marked the lead-time classifier as trained but unused by the current CLI; the time-horizon output is explicitly identified as heuristic.
8. Changed the evaluation metric label to HitRate@k, matching the implemented fraction of test cases with the relevant candidate in the top k.

## 5. Remaining work before publication

1. Execute `py ml/evaluate.py` in a clean environment and resolve any runtime/dependency issues.
2. Add automated tests for deterministic dataset generation, chronological split sizes, velocity extraction, and report schema.
3. Record exact package versions and rerun with multiple dataset seeds.
4. Avoid duplicating incident and branch distance when source locations are identical, or document their intended separate semantics when independent coordinates exist.
6. Avoid duplicating incident and branch distance when the source locations are identical; alternatively document why both are meaningful when independent coordinates exist.
7. Design a less circular synthetic label mechanism or add an independently sourced, appropriately governed dataset. Keep synthetic results explicitly separate from real-world validation.
8. Either connect the trained lead-time classifier to inference and evaluate it with suitable held-out metrics, or label current displayed time probabilities as heuristic and do not claim learned hazard prediction.
9. Add repeated-seed experiments, confidence intervals, and a pre-specified statistical comparison if making comparative performance claims.
10. Re-run all experiments from a clean environment and preserve the generated report, configuration, model hash, and exact command output.

## 6. Current research claims to avoid

- “Production-ready model.”
- “Statistically significant improvement.”
- “Leakage-free evaluation” without a complete feature-availability audit.
- “100% detection accuracy” based on Precision@3 or Precision@5.
- “81-minute predicted lead time”; 81 minutes is a simulator-generated median in the stored report.
- “Random-forest lead-time predictions” in the current CLI response; current inference uses fixed heuristics.

## 7. Scope and safety

The project is an investigative decision-support prototype. Candidate scores are not proof of wrongdoing and must not automatically trigger account freezes, enforcement action, or other consequential decisions. Any use with real personal or financial data requires appropriate authorization, privacy controls, access restrictions, retention limits, and human review.
