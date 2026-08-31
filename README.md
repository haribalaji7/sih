# SIF Precursor Intelligence Engine
### SIH 2026 · Problem Statement SIH26165 · Oil India Limited

An AI-powered HSSE report intelligence system that classifies Unsafe-Act, Unsafe-Condition, and Near-Miss reports for Serious Injury & Fatality (SIF) potential, tags them to IOGP Life-Saving Rules, and surfaces precursor patterns through an operator-grade dashboard.

---

## Features

| Feature | Description |
|---|---|
| **SIF Classification** | Rule-based + weighted NLP scoring — classifies each report as SIF-potential or non-SIF |
| **LSR Tagging** | Tags to one of 7 IOGP Life-Saving Rules (Energy Isolation, Hot Work, Confined Space, Line of Fire, Working at Height, Driving, Bypassing Safety Systems) |
| **🌐 Code-Mix Normalizer** | Pre-normalization layer for Assamese/Hindi-English code-mixed reports ("PPE nai thakise", "gas detector nai", etc.) using a 50-term safety glossary |
| **⚡ What-If Simulator** | Counterfactual severity escalation: "if this barrier had not held, 60% historical fatal rate" — per (hazard × barrier) lookup |
| **🛡 Barrier Health Index** | Exponential-decay trust scores per (barrier type, site) — tracks quietly failing controls as a leading indicator |
| **🎯 Span Highlighting** | Report text rendered with color-coded hazard/barrier-failure/consequence phrase highlights |
| **🔍 Similar Incidents** | Top-3 semantically nearest historical incidents via sentence-transformers cosine similarity |
| **🤝 Feedback Loop** | HSE officer confirm/reject buttons per AI tag — tracks model agreement rate on dashboard |

---

## Quick Start

**Option A — One command (Windows)**
```
start.bat
```
Opens both backend and frontend automatically.

**Option B — Manual**

```bash
# Terminal 1 — Backend
cd backend
pip install -r requirements.txt
python data/seed_generator.py   # generates 200 synthetic reports
python app.py                   # starts Flask on :5000

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev                     # starts Vite on :3000
```

Then open **http://localhost:3000**

> **First run**: The backend downloads `all-MiniLM-L6-v2` (~80 MB) for similarity search. This takes 2–5 minutes. Subsequent startups are instant.

---

## Architecture

```
frontend/          Vite + React SPA
  src/
    pages/         AnalyzePage, DashboardPage, BarrierHealthPage, IncidentLogPage
    components/    SpanHighlighter, RiskGauge, WhatIfPanel, SimilarIncidents
    api.js         Typed fetch client

backend/           Flask REST API (port 5000)
  app.py           8 API routes
  engine/
    normalizer.py  Code-mix pre-normalization (Assamese/Hindi glossary)
    classifier.py  SIF scoring + LSR tagging + span extraction
    whatif.py      Counterfactual severity simulator
    barrier_health.py  Exponential decay trust scoring
    embedder.py    sentence-transformers similarity search
  data/
    glossary.json         50-term Assamese/Hindi→English safety glossary
    lsr_keywords.json     Per-LSR keyword trigger sets
    escalation_table.json hazard×barrier → severity distribution
    reports.json          200 synthetic HSSE reports (generated)
    embeddings.npy        Pre-computed sentence embeddings (generated)
    barrier_health.json   Live barrier trust scores (generated)
```

---

## API Endpoints

| Method | Route | Description |
|---|---|---|
| POST | `/api/classify` | SIF score, LSR tag, span highlights, substitutions |
| POST | `/api/whatif` | Escalation probability per (hazard × barrier) |
| POST | `/api/similar` | Top-3 nearest historical incidents |
| GET  | `/api/barrier-health` | All barrier trust scores + histories |
| GET  | `/api/dashboard` | Aggregated stats for dashboard |
| GET  | `/api/reports` | Paginated report list with filters |
| POST | `/api/feedback` | Log HSE officer confirm/reject |
| POST | `/api/ingest` | Add + classify new report |

---

## Novelty Differentiators

### 1. Code-Mixed Language Handling
Field reports at OIL's Assam operations are frequently written in Assamese/Hindi-English ("barrier failure hoise", "PPE nai thakise"). A pre-normalization layer applies a 50-term glossary before any NLP runs. Try the **Confined Space (code-mixed)** sample in the Analyze page.

### 2. What-If Counterfactual Simulator
For any near-miss: "If the gas detector had not been present, this hazard×barrier pattern historically leads to 70% fatal rate." Pre-computed from synthetic dataset seeded with IOGP industry data patterns.

### 3. Barrier Health Index
Safety controls tracked as first-class entities over time. Exponential decay on every failure event. 2%/day recovery on clean intervals. Reframes the tool from "here are bad reports" to "this specific PPE compliance control is quietly failing at Duliajan Field."

### 4. Explainable Span Highlighting
Every classification shows its evidence — hazard phrases (amber), barrier failures (red), consequence phrases (purple) — computed from the same rule engine that produced the score. No black-box explanations.

### 5. Similar Incident Retrieval
`all-MiniLM-L6-v2` embeddings for all 200 corpus reports. Each new analysis surfaces the 3 closest historical incidents, giving instant institutional memory without search.

---

## Tech Stack

- **Frontend**: Vite 6 + React 19, vanilla CSS, Chart.js, react-router-dom
- **Backend**: Python 3.x, Flask 3, flask-cors, numpy, scikit-learn, sentence-transformers
- **Model**: `all-MiniLM-L6-v2` (offline, no API key, ~80 MB)

---

*Built for Smart India Hackathon 2026 · Problem SIH26165*
