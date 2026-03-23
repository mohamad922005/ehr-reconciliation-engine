from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

HEADERS = {"x-api-key": "supersecret123"}


def test_validate_data_quality_success():
    payload = {
        "demographics": {"name": "John Doe", "dob": "1955-03-15", "gender": "M"},
        "medications": ["Metformin 500mg", "Lisinopril 10mg"],
        "allergies": [],
        "conditions": ["Type 2 Diabetes"],
        "vital_signs": {"blood_pressure": "340/180", "heart_rate": 72},
        "last_updated": "2024-06-15"
    }
    response = client.post("/api/validate/data-quality", json=payload, headers=HEADERS)
    assert response.status_code == 200
    body = response.json()
    assert "overall_score" in body
    assert "issues_detected" in body
    assert len(body["issues_detected"]) >= 1


def test_validate_detects_implausible_bp():
    payload = {
        "demographics": {"name": "John Doe", "dob": "1955-03-15"},
        "medications": [],
        "allergies": [],
        "conditions": [],
        "vital_signs": {"blood_pressure": "340/180"},
        "last_updated": "2025-01-01"
    }
    response = client.post("/api/validate/data-quality", json=payload, headers=HEADERS)
    assert response.status_code == 200
    issues = response.json()["issues_detected"]
    assert any("physiologically implausible" in issue["issue"] for issue in issues)


def test_validate_bad_api_key():
    payload = {
        "demographics": {"name": "John Doe", "dob": "1955-03-15"},
        "medications": [],
        "allergies": [],
        "conditions": [],
        "vital_signs": {},
        "last_updated": "2025-01-01"
    }
    response = client.post(
        "/api/validate/data-quality",
        json=payload,
        headers={"x-api-key": "wrong"}
    )
    assert response.status_code == 401


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"