# Clinical Data Reconciliation Engine

A full-stack take-home project for reconciling conflicting EHR medication records and validating healthcare data quality.

## Overview

Healthcare systems often contain conflicting or outdated patient information across multiple sources such as hospital EHRs, primary care records, and pharmacy systems. This project provides a mini clinical data reconciliation engine that:

- reconciles conflicting medication records into a most likely truth
- assigns a confidence score
- generates clinician-friendly reasoning
- validates healthcare data quality across completeness, accuracy, timeliness, and clinical plausibility
- provides actionable issue explanations for suspicious or low-quality records

## Features

### Backend API
- `POST /api/reconcile/medication`
- `POST /api/validate/data-quality`
- FastAPI-based modular backend
- input validation using Pydantic
- basic API key protection via `x-api-key`
- structured JSON responses
- error handling and clean service separation

### Frontend Dashboard
- React + Vite frontend
- Tailwind CSS styling
- medication reconciliation view
- data quality validation view
- confidence score visualization
- clinician-friendly reasoning display
- approve/reject suggestion controls

### AI / Reasoning Layer
This project uses a pluggable reasoning layer for human-readable explanations.

For cost-free local development, the implementation uses a local simulated LLM service that:
- generates reconciliation reasoning
- explains detected data quality issues
- preserves a clean abstraction layer so a real LLM API can be added later without changing the API contract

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