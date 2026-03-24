# Clinical Data Reconciliation Engine

A full-stack take-home project for reconciling conflicting EHR medication records and validating healthcare data quality.

## Overview

Healthcare systems often contain conflicting or outdated patient information across multiple sources such as hospital EHRs, primary care records, and pharmacy systems. This project provides a mini clinical data reconciliation engine that:

- reconciles conflicting medication records into a most likely truth
- assigns a confidence score
- generates clinician-friendly reasoning
- validates healthcare data quality across completeness, accuracy, timeliness, and clinical plausibility
- provides actionable issue explanations for suspicious or low-quality records

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- lucide-react

### Backend
- Python
- FastAPI
- Uvicorn
- Pydantic
- python-dotenv

### Testing
- pytest
- FastAPI TestClient

## Project Structure

```text
ehr-reconciliation-engine/
├── backend/
│   ├── app/
│   │   ├── api/routes/
│   │   ├── core/
│   │   ├── models/
│   │   ├── services/
│   │   ├── utils/
│   │   └── main.py
│   ├── tests/
│   ├── .env
│   ├── requirements.txt
│   └── run.py
│
└── frontend/
    ├── src/
    ├── package.json
    └── vite.config.js

# Features

## Medication Reconciliation

Endpoint:

```
POST /api/reconcile/medication
```

The system receives conflicting medication records from multiple sources and determines the most reliable record.

Evaluation factors include:

• source reliability
• recency of updates
• patient clinical context
• safety checks (example: kidney function vs medication)

Example output:

```
{
 "reconciled_medication": "Metformin 500mg twice daily",
 "confidence_score": 0.88,
 "reasoning": "Primary care record is the most recent clinical encounter...",
 "recommended_actions": [
   "Update Hospital EHR",
   "Verify prescription with pharmacy"
 ],
 "clinical_safety_check": "PASSED"
}
```

---

## Data Quality Validation

Endpoint:

```
POST /api/validate/data-quality
```

Evaluates patient record quality using four dimensions:

• completeness
• accuracy
• timeliness
• clinical plausibility

The system detects issues such as:

• missing demographics
• impossible vital signs
• outdated records
• incorrect formatting

Example output:

```
{
 "overall_score": 62,
 "breakdown": {
   "completeness": 60,
   "accuracy": 50,
   "timeliness": 70,
   "clinical_plausibility": 40
 },
 "issues_detected": [
   {
     "field": "vital_signs.blood_pressure",
     "issue": "Blood pressure 340/180 is physiologically implausible",
     "severity": "high"
   }
 ]
}
```

---

# How to Run the Application Locally

## 1. Clone the repository

```
git clone <your-repository-url>
cd ehr-reconciliation-engine
```

---

## 2. Run Backend

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

Backend server runs at:

```
http://localhost:8000
```

Swagger documentation:

```
http://localhost:8000/docs
```

Create `.env` file inside the backend folder:

```
API_KEY=supersecret123
APP_ENV=development
```

---

## 3. Run Frontend

Open a new terminal:

```
cd frontend
npm install
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

In the UI configure:

```
Backend URL: http://localhost:8000
API Key: supersecret123
```

---

# AI / Reasoning Layer

The architecture includes a pluggable reasoning layer called `llm_service`.

For this implementation, a **local reasoning module simulates LLM behavior** to generate human‑readable explanations without requiring an external paid API.

The abstraction allows easy replacement with a real LLM provider such as:

• OpenAI
• Anthropic Claude
• open‑source models

This approach keeps the project fully runnable offline while maintaining extensibility.

---

# Key Design Decisions

## Deterministic Decision Logic

Medication reconciliation and data validation rely on deterministic rules instead of generative AI. This improves reliability and avoids unsafe AI‑only decisions.

## Modular Backend Architecture

The backend separates functionality into:

```
api
models
services
utils
core
```

This improves maintainability and testability.

## No Database

The assignment allowed in‑memory storage, so a database was intentionally omitted to keep the system lightweight.

## Simple API Authentication

A lightweight API key (`x-api-key`) protects the backend endpoints.

---

# Testing

The project includes unit tests covering:

• reconciliation endpoint
• missing API key handling
• invalid API key handling
• data quality validation
• implausible vital signs detection
• health endpoint

Run tests:

```
cd backend
pytest
```

---

# What I Would Improve With More Time

• integrate a real LLM API with prompt engineering
• add confidence score calibration
• detect duplicate patient records
• store clinician approve/reject actions
• Docker containerization
• production deployment
• richer frontend visualization

---

# Estimated Time Spent

Approximately **10–12 hours**.

Breakdown:

| Task                    | Time     |
| ----------------------- | -------- |
| Frontend dashboard      | ~3 hours |
| Backend API             | ~4-5 hours |
| Reconciliation logic    | ~2 hours |
| AI reasoning module     | ~2 hours  |
| Testing & documentation | ~2 hours |

---

# Submission Contents

This repository contains:

• frontend application
• backend API
• test suite
• documentation

The goal of this project is to demonstrate full‑stack development, API design, and explainable reasoning for healthcare data reconciliation.
