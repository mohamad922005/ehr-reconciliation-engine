from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

HEADERS = {"x-api-key": "supersecret123"}


def test_reconcile_medication_success():
    payload = {
        "patient_context": {
            "age": 67,
            "conditions": ["Type 2 Diabetes", "Hypertension"],
            "recent_labs": {"eGFR": 45}
        },
        "sources": [
            {
                "system": "Hospital EHR",
                "medication": "Metformin 1000mg twice daily",
                "last_updated": "2024-10-15",
                "source_reliability": "high"
            },
            {
                "system": "Primary Care",
                "medication": "Metformin 500mg twice daily",
                "last_updated": "2025-01-20",
                "source_reliability": "high"
            }
        ]
    }
    response = client.post("/api/reconcile/medication", json=payload, headers=HEADERS)
    assert response.status_code == 200
    assert "reconciled_medication" in response.json()
    assert "confidence_score" in response.json()


def test_reconcile_requires_api_key():
    payload = {
        "patient_context": {"age": 50, "conditions": [], "recent_labs": {}},
        "sources": [
            {
                "system": "Hospital EHR",
                "medication": "Aspirin 81mg daily",
                "last_updated": "2025-01-01",
                "source_reliability": "high"
            }
        ]
    }
    response = client.post("/api/reconcile/medication", json=payload)
    assert response.status_code == 401