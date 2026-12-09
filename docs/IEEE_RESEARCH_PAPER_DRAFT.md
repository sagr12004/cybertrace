# FinTrace: A Graph-Based and Machine-Learning Framework for Predictive ATM Cash-Out Risk Assessment in Multi-Hop Cyber-Fraud Investigations

**Research manuscript draft — IEEE-style structure**

**Authors:** [Author name(s) to be confirmed]  
**Affiliation:** [Department, Institution, City, Country]  
**Corresponding author:** [Email to be added]

> **Manuscript status:** Working academic draft based on the public repository `sagr12004/cybertrace` and its checked-in synthetic benchmark artifacts. The manuscript deliberately distinguishes implemented prototype behaviour from future work. It is not submission-ready until the authors reproduce the experiments, review the methodology, complete the author details, and verify every reference.

## Abstract

Digital financial fraud frequently involves a sequence of transfers through intermediary accounts before funds are withdrawn or otherwise converted into less traceable forms. Investigations therefore require more than the inspection of an isolated transaction: they benefit from reconstructing account relationships, examining transfer sequences, and prioritising possible downstream cash-out locations. This paper presents FinTrace, a research prototype for multi-hop transaction investigation and predictive ranking of candidate automated teller machine (ATM) locations. The system combines an account-transaction graph, graph-derived investigation views, a machine-learning candidate ranker, geospatial visualisation, case-management workflows, and optional AI-assisted case summarisation. Its ranking pipeline extracts fifteen spatial, historical, temporal, ATM, and transaction-context features and applies a calibrated gradient-boosting classifier to score candidate ATMs. A separate random-forest model estimates a coarse lead-time category. The repository contains a stored evaluation report for 150 synthetic cases, but a source-level audit found that the evaluation script loads a previously exported model rather than training on the 97 cases declared in that report's split. The training script separately generates 140 cases and uses 91 for training, consistent with the 1,456 candidate rows in the checked-in model metadata. The stored report records Precision@1 of 67.74%, Precision@3 of 100%, Precision@5 of 100%, and mean reciprocal rank of 0.828, compared with 58.06%, 83.87%, 96.77%, and 0.7172, respectively, for the historical-hotspot baseline. These figures are retained only as unverified repository artifacts pending a reproducible rerun. Moreover, the simulator generates labels using factors also represented in the feature space; the figures must not be interpreted as real-world fraud-prediction performance. The paper describes the architecture, feature design, benchmark protocol, observed results, methodological caveats, and validation required before operational use.

**Index Terms—** financial fraud analytics, transaction networks, graph analysis, ATM risk ranking, machine learning, geospatial investigation, synthetic data.

## I. INTRODUCTION

Digital payment systems enable rapid movement of funds, but the speed and connectivity of these systems can also complicate the investigation of fraudulent transfers. In a suspected fraud case, the initial transfer may be followed by several intermediary movements among accounts. A final withdrawal or other conversion event can occur after the funds have passed through multiple accounts. Examining each transaction independently may obscure the relationships among accounts and the sequence of transfers that investigators need to reconstruct.

Graph representations provide a natural way to model such relationships. Accounts can be represented as vertices and transfers as directed, time-stamped edges. The resulting network makes it possible to inspect multi-hop paths, identify highly connected accounts, and explore the position of an account within a larger transaction structure. Research on anti-money-laundering analytics has increasingly examined network information because suspicious financial activity often involves connected parties rather than independent observations [1]. Work on Bitcoin transaction graphs has likewise shown the value of combining transaction attributes with graph structure for financial forensics [2], [3].

A second problem arises after a suspicious transfer path has been identified: investigators may need to prioritise locations for further examination. In the prototype studied here, this task is represented as ranking a set of candidate ATMs associated with a complaint. Candidate ranking is not equivalent to predicting that a person will commit an offence or that a withdrawal will certainly occur at a particular machine. It is a decision-support problem in which the system orders candidate locations using available case context and historical or simulated attributes. A human investigator remains responsible for verification and any subsequent action.

This paper examines the FinTrace prototype available in the authors' repository. The implementation combines a React-based interface, an Express API, account-network analysis, a Python machine-learning pipeline, Leaflet mapping, complaint and investigation workflows, an application-level audit history, and optional generative-AI assistance. The main research focus of this manuscript is narrower than the full user interface: it is the ranking of candidate ATM locations in a simulated multi-hop cyber-fraud scenario.

The paper makes four contributions. First, it documents an integrated prototype that connects complaint context, transaction-network inspection, candidate ATM ranking, and geospatial presentation. Second, it describes a fifteen-feature candidate representation spanning spatial, historical, ATM, transaction, and temporal information. Third, it reports the repository's chronological synthetic benchmark and compares the learned ranker with random, spatial-proximity, and historical-hotspot baselines. Fourth, it identifies the limitations of the current benchmark, especially its small test set and the relationship between synthetic label generation and model inputs.

The remainder of this paper is organised as follows. Section II reviews relevant research. Section III formulates the candidate-ranking problem. Section IV describes the system architecture. Section V presents the methodology and feature representation. Section VI reports the available evaluation. Section VII discusses the findings and limitations. Section VIII concludes the paper and outlines further validation.

## II. RELATED WORK

### A. Transaction-Graph Analysis for Financial Forensics

Weber et al. introduced the Elliptic Bitcoin transaction dataset and investigated illicit-transaction classification using traditional machine-learning methods and graph convolutional networks [2]. Their work represents transactions as graph nodes and payment flows as directed edges. It demonstrates the research value of relational information for financial forensics, while also noting the practical difficulty of interpreting large and evolving transaction graphs.

Elmougy and Liu extended this direction through Elliptic++, which includes transaction-level and wallet-address-level graph representations [3]. Their study considers multiple graph types to support the detection of suspicious transactions and illicit addresses. These works concern public blockchain data, whereas the present prototype focuses on a simulated account-transfer investigation and candidate ATM ranking. The common methodological principle is that relationships between entities can provide context that is absent from isolated records.

### B. Network Analytics for Anti-Money Laundering

Deprez et al. reviewed 97 studies on network analytics for anti-money-laundering tasks and proposed a framework for comparing approaches [1]. Their review describes the range of rule-based, manually engineered, random-walk, and deep-learning methods used in the literature. The authors also caution that graph-learning results depend on factors such as class imbalance and network topology, and that synthetic datasets can produce overly optimistic performance estimates. This observation is directly relevant to the interpretation of the CyberTrace benchmark: a simulator is useful for controlled experimentation, but it cannot establish performance on real financial activity.

### C. Positioning of the Present Work

The cited studies investigate graph-based financial analysis and illicit-activity detection. FinTrace addresses a related but distinct decision-support task: given a complaint and a defined set of candidate ATMs, rank the candidates using features derived from location, ATM attributes, transaction context, and historical records. The present work does not claim to introduce graph analytics, a new general-purpose AML algorithm, or a validated operational prediction method. Its contribution is an implementation-level integration and a preliminary synthetic evaluation of candidate-location ranking within an investigative workflow.

## III. PROBLEM FORMULATION

Let a complaint be represented by (c), its associated transaction sequence by (T_c), and the candidate ATM set by (A_c = \{a_1, a_2, \ldots, a_m\}\). For each candidate ATM (a_j), the system constructs a feature vector:

\[
x_{c,j} = [x_1, x_2, \ldots, x_{15}] .
\]

A trained classifier estimates a score:

\[
s_{c,j} = P(y_{c,j}=1 \mid x_{c,j}),
\]

where (y_{c,j}=1) denotes that candidate (a_j) is the simulator-designated cash-out location for complaint (c). Candidates are sorted in descending order of (s_{c,j}), producing a ranked list for review.

The task is evaluated as a one-relevant-candidate ranking problem in the current synthetic benchmark. For a test case with true candidate rank (r_c), Precision@K is recorded as:

\[
P@K = \frac{1}{N}\sum_{c=1}^{N} \mathbb{1}(r_c \leq K),
\]

and mean reciprocal rank is:

\[
MRR = \frac{1}{N}\sum_{c=1}^{N}\frac{1}{r_c}.
\]

Here, (N) is the number of test complaints. Since each complaint has one simulator-designated candidate, the reported Precision@K is the fraction of cases in which that candidate appears within the first K positions. It should not be confused with the conventional item-level precision calculation over a multi-relevant-item retrieval set.

The prediction time is represented by a cutoff timestamp (t_c). Historical features should use only records available at or before that cutoff. The repository filters historical withdrawal records against this timestamp in the feature extraction routine. However, the synthetic generator and fallback values require additional audit before the evaluation can be described as fully leakage-free.

## IV. SYSTEM ARCHITECTURE

The prototype is organised into a client layer, an application API, an analysis layer, and supporting visualisation and assistance components.

### A. Client and API Layers

The user interface is implemented using React 19, TypeScript, and Vite. It provides complaint and investigation views, transaction and account-network visualisations, candidate-location presentation, and map-based context. The Express backend exposes REST endpoints for complaints, transactions, networks, withdrawals, predictions, alerts, audit records, and AI-assisted operations.

### B. Transaction-Network Analysis

The backend invokes an account-network utility to construct a complaint-related network from account and transaction records. The interface uses React Flow to present graph structures. The code computes network indicators such as in-degree, out-degree, and betweenness centrality. These indicators help describe account connectivity and intermediary positions; they do not independently prove suspicious intent.

### C. Candidate Ranking Service

The prediction endpoint passes complaint context, candidate ATMs, related transactions, and historical withdrawal records to a Python prediction script. The Python process performs feature extraction and invokes the trained model. If the Python process fails or does not return usable output, the backend has a heuristic fallback implemented in TypeScript. This fallback is operationally useful for continuity but must be distinguished from the learned model in experimental reporting.

### D. Geospatial and Investigative Support

Leaflet provides map-based presentation of candidate ATM locations and case context. Complaint and investigation workflows allow records to be created, reviewed, and updated. The repository also contains an application-level SHA-256-linked audit structure. This is a local integrity-oriented implementation and is not a distributed blockchain or a certification of legal admissibility.

An optional Google Gemini integration supports case summaries and natural-language questions. Its output is advisory and requires human review. The current application initializes core records from in-memory seed data; it should therefore be described as a prototype rather than a deployed banking or law-enforcement platform.

**Fig. 1.** High-level data flow: complaint and transaction records → account-network analysis and feature extraction → candidate ATM scoring → ranked candidates and map-based investigation view.

## V. METHODOLOGY

### A. Synthetic Benchmark Construction

The repository's dataset generator creates 150 chronological complaint cases. Cases are generated from January 2026 onward, with time increments between successive cases. Each case contains a complaint context, a multi-hop transaction sequence, a candidate set drawn from sixteen seeded Bengaluru ATM records, a simulator-designated cash-out ATM, and a lead-time value.

The designated candidate is generated using a score that combines proximity to the incident, CCTV vulnerability, historical fraud count, and a random Gaussian component. In simplified form, the generator computes:

\[
z(a) = 2.5p(a) + 2.0v(a) + 1.8h(a) + \epsilon,
\]

where (p(a)) is a proximity factor, (v(a)) is a CCTV-vulnerability term, (h(a)) is a normalised historical-count term, and \(\epsilon\) is random noise. The candidate with the largest generated score becomes the ground-truth ATM for that case.

This construction is important to the interpretation of the results. Several of the same underlying quantities are available to the ranker as input features. The benchmark therefore tests whether the model can learn the simulator's candidate-selection process; it does not provide an independent observation of real-world criminal behaviour.

### B. Chronological Partitioning

The evaluation script generates 150 cases and reports a chronological partition of 97 training, 22 validation, and 31 test cases. However, the evaluation script does not build a training matrix or fit a model from its 97 training cases; it loads the pre-existing `ranker_pipeline.pkl` artifact. The separate training script generates 140 cases, takes 65% (91 cases) for training, and creates 16 candidate rows per case. The checked-in metadata records 1,456 training samples, exactly consistent with 91 × 16, not 97 × 16. Thus, the model provenance and evaluation split are not aligned, and the stored results cannot currently be described as a single experiment trained on the declared 97-case training partition. This mismatch must be resolved by a clean, scripted train-then-evaluate run that records the model hash and dataset parameters.

Chronological partitioning is preferable to a random row-level split when the intended use involves predicting future cases. Nevertheless, chronological ordering alone does not establish complete absence of leakage. The feature generation, static ATM fields, label construction, model calibration procedure, and test-time data availability must all be reviewed.

### C. Feature Representation

The feature extractor defines fifteen candidate-level features:

1. Distance from the incident location to the candidate ATM.
2. Distance from the suspected mule branch area to the candidate ATM.
3. Corridor-alignment score between geographic vectors.
4. Historical fraud or withdrawal count for the candidate ATM.
5. Local cash-out density indicator.
6. CCTV vulnerability score.
7. Cash-reserve ratio.
8. Indicator for 24-hour ATM availability.
9. Log-transformed reported fraud amount.
10. Transaction-hop count.
11. Rapid-velocity indicator.
12–13. Sine and cosine encodings of complaint hour.
14. Night-window indicator.
15. Prior activity by the suspected account at the candidate ATM.

Geographic distance is calculated using the Haversine formula. Cyclical time encoding represents the hour of day using sine and cosine terms, avoiding an artificial discontinuity between 23:00 and 00:00. CCTV vulnerability is computed from the inverse of a supplied CCTV-health score. Cash reserve is normalised against a fixed reference amount in the feature extractor.

The current feature implementation contains defaults for missing location, ATM, transaction, and historical fields. These defaults make the prototype resilient to incomplete demonstration records, but they can also create artificial patterns. A production-oriented study would need explicit missingness indicators, data-quality checks, documented measurement provenance, and sensitivity analysis.

### D. Learning Algorithms

The candidate-ranking model uses a scikit-learn GradientBoostingClassifier with 80 estimators, learning rate 0.08, maximum depth 4, subsampling 0.85, and a fixed model random state. The training script wraps the classifier in CalibratedClassifierCV using sigmoid calibration and three-fold cross-validation. The resulting positive-class probabilities are used to rank candidate ATMs.

A separate RandomForestClassifier with 40 estimators and maximum depth 3 is trained and exported to predict one of four lead-time buckets: up to 30 minutes, 30–60 minutes, 60–180 minutes, or more than 180 minutes. However, inspection of `ml/predict.py` shows that the current inference path does not invoke the exported `hazard_model`. Instead, the returned time-horizon probabilities are fixed heuristic values selected from the complaint's `rapidVelocity` flag. The trained lead-time classifier is therefore not demonstrated as an active inference component in the current CLI, and no lead-time prediction-performance claim is made here.

### E. Baselines and Evaluation Measures

The evaluation script compares four ranking methods: random ordering, ascending distance from the incident, descending historical-hotspot score, and the learned classifier. The evaluator reports HitRate@1, HitRate@3, HitRate@5, HitRate@10, mean reciprocal rank, and mean rank. HitRate@k is the fraction of complaints for which the single simulator-designated relevant ATM appears in the top k; it is not conventional Precision@k. A Brier score is calculated for the learned model's candidate-level probabilities.

The original checked-in evaluation code used an unseeded global shuffle and loaded a pre-existing model bundle. The pipeline has since been revised: the evaluator now creates one deterministic 150-case dataset, uses the shared chronological 97/22/31 split, trains on the 97 training cases, and uses a dedicated random-baseline seed. The fresh run records the model SHA-256 hash and dataset parameters. These changes have been committed, but the revised experiment has not yet been executed in a clean environment; therefore, the legacy table below is retained only as historical repository output and is not a result of the revised pipeline.

## VI. EXPERIMENTAL RESULTS

### A. Ranking Performance

The legacy checked-in evaluation report contained the following results for a 31-case test partition. These values predate the corrected train/evaluation pipeline and must not be cited as results of the revised experiment.

| Method | Legacy HitRate@1 | Legacy HitRate@3 | Legacy HitRate@5 | Legacy HitRate@10 | MRR | Mean rank |
|---|---:|---:|---:|---:|---:|---:|
| Random baseline | 0.00% | 12.90% | 38.71% | 67.74% | 0.1785 | 8.00 |
| Spatial proximity | 16.13% | 51.61% | 74.19% | 100.00% | 0.4312 | 3.39 |
| Historical hotspot | 58.06% | 83.87% | 96.77% | 100.00% | 0.7172 | 2.03 |
| Learned ranker | **67.74%** | **100.00%** | **100.00%** | **100.00%** | **0.8280** | **1.39** |

Under the legacy report, the stored ranker placed the simulator-designated candidate first in 21 of 31 cases and within the top three in all 31 cases. These historical values are not independently reproduced and should not be interpreted as a validated comparison.

### B. Probability and Lead-Time Artifacts

The checked-in evaluation report records a Brier score of 0.0307 for the candidate-level probabilities. It also records a synthetic lead-time median of 81 minutes, with a 25th percentile of 45 minutes and a 75th percentile of 105 minutes. The lead-time values are generated by the simulator and are not observed operational response times. The Brier score is also conditional on the synthetic labels and candidate set; it should not be interpreted as evidence of calibration on real data.

### C. Feature Importance

The checked-in model metadata reports the largest feature-importance values for CCTV vulnerability (22.14%), historical ATM fraud count (20.09%), local cash-out density (16.39%), distance from incident (16.15%), and distance from the suspected branch area (13.58%). These values are model-specific impurity-based importances from the fitted gradient-boosting estimator. They are not causal effects and should not be interpreted as proof that these factors drive actual cash-out behaviour.

## VII. DISCUSSION AND LIMITATIONS

The repository benchmark suggests that a learned ranker can reproduce the simulator's designated candidate more consistently at the top of the list than the implemented random, proximity, and historical-hotspot baselines. The difference between the learned ranker and the historical baseline is modest at Precision@5 because the historical baseline already reaches 96.77% on a test set of 31 cases. The learned ranker improves Precision@1 by approximately 9.68 percentage points on this particular test artifact.

Several limitations restrict the strength of this finding.

First, the benchmark is synthetic. The simulator chooses the designated ATM using proximity, CCTV vulnerability, and historical-count factors that are also represented in the candidate feature space. This creates a close relationship between the label-generation rule and the model inputs. High ranking performance may therefore reflect successful recovery of the simulator's scoring rule rather than generalisation to real cash-out behaviour.

Second, the test set contains only 31 complaints. A small test set yields coarse metric increments and substantial uncertainty. Confidence intervals, repeated seeds, and larger independent test sets are needed. The random baseline also requires a fixed seed for exact reproducibility.

Third, the current feature extractor uses static ATM attributes and fallback values. The feature provenance and availability at the prediction cutoff must be documented. In particular, the fallback to a static historical incident count when no prior withdrawal record is found should be examined to establish whether the value would genuinely have been available at prediction time. The incident area and suspected branch area are generated from the same area in the synthetic dataset, making their two distance features redundant in that benchmark. In addition, the rapid-velocity feature is set to 1 whenever at least two transactions are present; all generated cases have two to four transactions, so this feature does not encode the actual transaction time gaps in the current synthetic experiment.

Fourth, the model's reported feature importances are not explanations of individual predictions. A future version should provide validated local explanations and assess their stability. The separate lead-time classifier also requires its own held-out metrics; the synthetic lead-time distribution alone is not a measure of predictive accuracy.

Fifth, the application currently uses in-memory seeded data for major backend collections. The repository does not establish production integration with banks, national complaint systems, law-enforcement dispatch, or live ATM telemetry. The local audit mechanism is not a distributed blockchain and does not itself establish legal admissibility.

Finally, the current evaluation report's claim of statistical outperformance is not supported by a statistical significance test in the implementation. The report uses a deterministic synthetic label process with overlapping input features and an unseeded random baseline. The reported differences should therefore be described as observed metric differences on one stored synthetic run, not as statistically significant evidence. Any deployment involving real financial or personal information would require security controls, access management, privacy and retention policies, audit review, bias assessment, and a clear human decision process. A candidate score must never be treated as proof of wrongdoing or as an automatic basis for freezing an account or dispatching enforcement personnel.

## VIII. CONCLUSION AND FUTURE WORK

This paper has described FinTrace, a prototype that combines transaction-network investigation with machine-learning ranking of candidate ATM locations. The implementation links a React and TypeScript client with an Express backend, graph analysis utilities, a Python feature and model pipeline, and geospatial presentation. The candidate ranker implementation defines fifteen features and a calibrated gradient-boosting classifier. The training and evaluation code has been aligned to a shared deterministic chronological split, and the evaluator now fits a fresh model from the corresponding training partition before scoring the held-out test cases. However, the corrected experiment has not yet been executed and independently checked. Accordingly, this draft does not report new performance figures; the legacy metrics remain historical artifacts only.

The results are preliminary. Because the simulator's label-generation process uses factors represented in the model features, and because the test partition is small, the reported performance should be interpreted only as a controlled synthetic demonstration. It does not establish effectiveness on real financial crime cases.

Future work will focus on independently sourced and appropriately governed datasets, a transparent audit of feature availability and label construction, deterministic repeated experiments, ablation studies, uncertainty estimates, and separate evaluation of the lead-time classifier. Additional work is also required to move from in-memory demonstration data to a secure persistent architecture and to validate the usefulness of the interface with domain experts. These steps are necessary before the framework can be considered for operational decision support.

## REFERENCES

[1] B. Deprez, T. Vanderschueren, B. Baesens, T. Verdonck, and W. Verbeke, “Network Analytics for Anti-money Laundering—A Systematic Literature Review and Experimental Evaluation,” *INFORMS Journal on Data Science*, vol. 5, no. 2, pp. 119–154, 2026. doi: 10.1287/ijds.2024.0042.

[2] M. Weber, G. Domeniconi, J. Chen, D. K. I. Weidele, C. Bellei, T. Robinson, and C. E. Leiserson, “Anti-Money Laundering in Bitcoin: Experimenting with Graph Convolutional Networks for Financial Forensics,” arXiv:1908.02591, 2019. doi: 10.48550/arXiv.1908.02591.

[3] Y. Elmougy and L. Liu, “Demystifying Fraudulent Transactions and Illicit Nodes in the Bitcoin Network for Financial Forensics,” in *Proc. 29th ACM SIGKDD Conf. Knowledge Discovery and Data Mining (KDD ’23)*, 2023, pp. 3979–3990, doi: 10.1145/3580305.3599803.

## AUTHOR CHECKLIST BEFORE SUBMISSION

- [ ] Confirm author names, department, institution, and corresponding email.
- [ ] Run the revised `py ml/evaluate.py` pipeline from a clean environment and review the generated report.
- [x] Add a dedicated fixed seed for the random baseline.\n- [ ] Repeat the benchmark over multiple dataset seeds.
- [ ] Audit synthetic label construction and all feature values available at the prediction cutoff.
- [ ] Add confidence intervals and a larger independent test set if possible.
- [ ] Evaluate the lead-time classifier separately using appropriate metrics.
- [ ] Verify the model artifact used to generate the stored evaluation report.
- [ ] Confirm all references against the publisher records and add further directly relevant literature.
- [ ] Format the final manuscript using the IEEE template required by the college.
- [ ] Ensure the final text accurately reflects the authors' own work and interpretation.
