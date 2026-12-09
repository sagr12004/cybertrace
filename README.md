# FinTrace

**Financial Crime Investigation and Predictive Cash-Out Risk Analysis Platform**

FinTrace is a research-oriented platform for exploring how transaction-network analysis, machine learning, geospatial visualization, and case-management workflows can support the investigation of suspected digital financial fraud.

The project brings together multi-hop transaction tracing, account-network analysis, candidate ATM risk ranking, complaint and investigation workflows, and an optional AI-assisted case summary interface. It is designed as an investigative decision-support prototype: predictions are leads for human review, not proof of criminal activity or instructions to take enforcement action.

> **Project identity:** This repository was previously presented as CyberTrace AI. The product and research direction are now presented as **FinTrace**. The repository URL and some internal source-code identifiers may continue to use the legacy CyberTrace name while the project is updated incrementally.

---

## Table of contents

- [Objectives](#objectives)
- [Key capabilities](#key-capabilities)
- [System architecture](#system-architecture)
- [Technology stack](#technology-stack)
- [Machine-learning approach](#machine-learning-approach)
- [Current benchmark](#current-benchmark)
- [Data, privacy, and limitations](#data-privacy-and-limitations)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [API overview](#api-overview)
- [Research direction](#research-direction)
- [Repository structure](#repository-structure)
- [Contributing](#contributing)
- [License](#license)

---

## Objectives

FinTrace explores the following research and engineering objectives:

1. Represent financial transfers as connected account and transaction networks.
2. Reconstruct multi-hop money trails to support case investigation.
3. Identify structurally important accounts using graph measures such as degree and betweenness centrality.
4. Rank candidate ATM locations using transaction, spatial, temporal, historical, and ATM-related features.
5. Present analytical outputs through interactive graph and map visualizations.
6. Maintain case notes and an application-level audit history to support review.
7. Provide optional AI-assisted summaries grounded in the case information supplied to the application.

## Key capabilities

### 1. Complaint intake and case workflow

- Register and view cyber-fraud complaints.
- Track complaint status and associated investigation records.
- Provide a citizen-facing complaint interface and investigator-facing workflow.
- Display seeded example cases for development and demonstration.

### 2. Multi-hop transaction analysis

- Retrieve transactions associated with a complaint.
- Represent account relationships as a directed network.
- Visualize transaction paths and connected accounts.
- Calculate network indicators, including in-degree, out-degree, and betweenness centrality.

### 3. Predictive ATM candidate ranking

- Generate a feature vector for each complaint and candidate ATM pair.
- Rank candidate locations using the Python machine-learning pipeline.
- Return candidate scores and supporting feature information where available.
- Use a heuristic fallback path if the Python prediction process cannot run.

### 4. Geospatial visualization

- Display candidate ATM locations and relevant case context on an interactive map.
- Use Leaflet with map tiles from OpenStreetMap.
- Support spatial exploration of candidate locations and risk-related information.

### 5. Alerts, investigations, and audit history

- View and update investigation records.
- Create and update application alerts.
- Record selected case actions in an application-level audit history.
- Use SHA-256-linked record structures in the local audit-ledger implementation.

The audit implementation is an application prototype. It should not be interpreted as a deployed distributed blockchain, an independently certified evidence-preservation service, or a guarantee of legal admissibility.

### 6. AI-assisted investigation support

- Optionally connect the application to the Google Gemini API.
- Generate case summaries and answer case-context questions.
- Retain a deterministic fallback path when an API key is not configured.

AI-generated content is advisory and must be checked by a human reviewer.

---

## System architecture

The current prototype uses a React client, an Express API, and a Python machine-learning process.

```text
                +-----------------------------+
                |       FinTrace Client       |
                | React / TypeScript / Vite   |
                +--------------+--------------+
                               |
                         HTTP / REST
                               |
                +--------------v--------------+
                |       Express Backend       |
                | Complaint and case workflow |
                | Transaction and alert APIs  |
                +------+----------------+-----+
                       |                |
              +--------v-------+  +-----v----------------+
              | Graph Analysis |  | Prediction Orchestrator|
              | Account network|  | Python process bridge |
              +----------------+  +----------+------------+
                                             |
                                  +----------v-----------+
                                  | Python ML Pipeline   |
                                  | Feature extraction   |
                                  | Candidate ATM ranker |
                                  | Hazard classification|
                                  +----------------------+

                +-----------------------------+
                | Visualization and Support   |
                | React Flow / Leaflet        |
                | Optional Gemini integration|
                | Application audit history   |
                +-----------------------------+
```

**Figure 1.** High-level architecture of the current FinTrace prototype.

### Architecture notes

- The frontend is served through the Vite development integration in the Express application.
- The backend currently initializes its main complaint, account, transaction, ATM, withdrawal, prediction, alert, investigation, and audit collections from seeded in-memory data.
- The prediction API invokes the Python script and can fall back to a TypeScript heuristic prediction path.
- The optional Gemini integration is configured through an environment variable.
- Persistent database deployment and live integrations with banks or law-enforcement systems are not established by the current in-memory prototype.

---

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express |
| Machine learning | Python, scikit-learn, NumPy |
| Graph visualization | `@xyflow/react` |
| Maps | Leaflet, OpenStreetMap |
| Charts and interface | Recharts, Lucide React |
| AI assistance | Google GenAI SDK (optional) |
| Audit integrity primitives | SHA-256 hashing |

---

## Machine-learning approach

The ATM candidate-ranking pipeline is implemented under `ml/`.

### Feature engineering

The feature extractor defines 15 inputs covering several categories:

- **Spatial:** distance from the incident and suspected mule branch; corridor alignment.
- **Historical:** prior ATM withdrawal counts and local cash-out density.
- **ATM characteristics:** CCTV vulnerability, cash-reserve ratio, and 24-hour availability.
- **Transaction context:** reported fraud amount, transaction-hop count, and rapid-velocity indicator.
- **Temporal:** cyclical hour encodings and a night-window indicator.
- **Account history:** prior activity by the suspected account at a candidate ATM.

Historical withdrawal records are filtered against the supplied cutoff timestamp in the feature extraction path. The use of a chronological split is intended to model prediction on later cases; the synthetic data-generation process and all feature provenance should still be independently audited before making a strict no-leakage claim.

### Models

The training code includes:

- A `GradientBoostingClassifier` for candidate ATM classification.
- Sigmoid probability calibration through `CalibratedClassifierCV`.
- A `RandomForestClassifier` for lead-time bucket classification.
- A TypeScript heuristic fallback used when the Python prediction process is unavailable.

The candidate ranker orders ATMs by predicted positive-class probability. The temporal model uses four lead-time buckets: up to 30 minutes, 30–60 minutes, 60–180 minutes, and over 180 minutes.

---

## Current benchmark

The repository contains a stored evaluation report for 150 synthetic cases, split by the evaluation script into 97 training, 22 validation, and 31 test cases. **This report is not yet a reproducible, end-to-end experiment.** A source-code audit found that the evaluation script loads an existing model artifact rather than training a model on the 97 cases declared in that evaluation split. The training script separately generates 140 cases and uses 91 cases for training (65% of 140); the checked-in model metadata records 1,456 candidate rows, which is consistent with 91 cases multiplied by 16 ATM candidates.

The stored report contains the following metrics:

| Method | Precision@1 | Precision@3 | Precision@5 | MRR | Mean rank |
|---|---:|---:|---:|---:|---:|
| Random baseline | 0.00% | 12.90% | 38.71% | 0.1785 | 8.00 |
| Spatial proximity | 16.13% | 51.61% | 74.19% | 0.4312 | 3.39 |
| Historical hotspot | 58.06% | 83.87% | 96.77% | 0.7172 | 2.03 |
| Stored ML ranker result | **67.74%** | **100.00%** | **100.00%** | **0.8280** | **1.39** |

These are values copied from the checked-in report, not results independently reproduced during the current audit. They must be treated as provisional until the training and evaluation scripts are aligned, the exact model artifact is identified, and the experiment is rerun from a clean environment. The random baseline is also unseeded in the evaluation script, so its result is not guaranteed to repeat.

**Synthetic-label limitation:** the simulator chooses the designated ATM using proximity, CCTV vulnerability, historical fraud count, and random noise. The ranker receives overlapping features, including incident distance, CCTV vulnerability, historical count, and a density value derived from historical count. The benchmark therefore measures recovery of the simulator's rule, not independently observed real-world cash-out behaviour.

**Other implementation caveats:** the feature extractor sets the rapid-velocity feature to 1 whenever at least two transactions are present, regardless of their actual time gaps; the generated cases always contain at least two transactions. The random-forest lead-time model is trained and exported, but the current prediction CLI does not call it; its displayed time-horizon probabilities are hard-coded from the rapid-velocity flag. Consequently, the stored lead-time distribution is a simulator-generated label summary, not evidence of lead-time prediction accuracy.

See [the experimental validation audit](docs/EXPERIMENTAL_VALIDATION_AUDIT.md) for the source-level findings and the work required before publication.
---

## Data, privacy, and limitations

- The included example complaints, accounts, transactions, withdrawals, and ATM records are seeded or generated application data. They must not be treated as real customer or bank records.
- The current backend uses in-memory data stores for its primary application state. Data created during a session may be lost when the server restarts.
- The current repository does not demonstrate a live connection to banking rails, the National Cyber Crime Reporting Portal, CFCFRMS, police dispatch systems, or production bank databases.
- The audit ledger is a local application-level integrity mechanism, not a distributed blockchain network.
- Predictions are candidate rankings for investigation support. They do not establish that an account holder committed an offence or that a particular ATM will be used.
- The benchmark is synthetic and relatively small. Evaluation on independently sourced, appropriately governed data is required before making operational claims.
- The system should be used with appropriate access controls, data minimization, retention policies, and human review if it is extended to real personal or financial data.

---

## Getting started

### Prerequisites

- Node.js 18 or later
- npm 9 or later
- Python 3.10 or later
- pip

### 1. Clone the repository

```bash
git clone https://github.com/sagr12004/cybertrace.git
cd cybertrace
```

### 2. Install JavaScript dependencies

```bash
npm install
```

### 3. Install Python dependencies

```bash
python -m pip install numpy scikit-learn
```

If your environment uses the Python launcher on Windows, you can use:

```powershell
py -m pip install numpy scikit-learn
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
GEMINI_API_KEY=
```

The Gemini API key is optional. Keep real API keys private and do not commit them to the repository.

### 5. Train the ranking model

```bash
python ml/train_ranker.py
```

On Windows:

```powershell
py ml/train_ranker.py
```

### 6. Start the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 7. Build and run

```bash
npm run build
npm start
```

### Useful scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Express/Vite development application |
| `npm run build` | Build the frontend |
| `npm start` | Start the application server |
| `npm run lint` | Run the TypeScript compiler check |
| `npm test` | Run the configured citizen-suite tests |
| `python ml/train_ranker.py` | Train and export the ML models |
| `python ml/evaluate.py` | Run the synthetic ranking evaluation |

---

## API overview

The Express backend currently exposes routes including:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Application health and configuration status |
| GET, POST | `/api/complaints` | List and register complaints |
| GET | `/api/complaints/:id` | Retrieve a complaint |
| GET | `/api/complaints/:id/transactions` | Retrieve complaint-related transactions |
| GET | `/api/complaints/:id/network` | Compute the account network |
| GET | `/api/complaints/:id/withdrawals` | Retrieve related withdrawal records |
| POST | `/api/v1/predict/rank` | Rank candidate ATMs |
| GET | `/api/alerts` | Retrieve application alerts |
| GET | `/api/audit` | Retrieve application audit records |
| POST | `/api/ai/summarize` | Request an AI-assisted case summary |
| POST | `/api/ai/ask` | Ask a case-context question |

These endpoints operate on the current prototype's application data and configured integrations. They are not external institutional interfaces.

---

## Research direction

The current research direction is to evaluate whether graph-derived transaction context and spatial, temporal, historical, and ATM-related features can improve the ranking of candidate cash-out locations in a synthetic multi-hop fraud scenario.

Planned research extensions include:

- Independent validation using appropriately licensed and documented datasets.
- Ablation studies to measure the contribution of feature groups.
- Robustness tests across different simulator scenarios and random seeds.
- Calibration and ranking evaluation with confidence intervals.
- Better temporal validation and an explicit audit of feature/label generation.
- Persistent storage and access-control design.
- Further study of explainability and investigator feedback.

Research claims should be limited to experiments that have been implemented, reproduced, and documented.

---

## Repository structure

```text
cybertrace/
├── ml/
│   ├── dataset.py
│   ├── evaluate.py
│   ├── features.py
│   ├── predict.py
│   ├── train_ranker.py
│   └── evaluation_report.json
├── simulator/
├── src/
│   ├── data/
│   ├── server/
│   ├── types/
│   └── utils/
├── tests/
├── server.ts
├── package.json
└── README.md
```

The structure above highlights the main application areas; additional UI components and configuration files are omitted for readability.

---

## Contributing

Contributions are welcome. For substantial changes:

1. Describe the problem and intended change.
2. Keep the frontend, backend, and ML pipeline modular.
3. Document API contract changes.
4. Add or update tests where practical.
5. Record dataset provenance and evaluation procedures for ML changes.
6. Avoid committing credentials, private data, or real financial records.

## License

No license has been confirmed in this README. Unless a license file is added to the repository, reuse and redistribution permissions should not be assumed.
