from pydantic import BaseModel, Field
from typing import Dict, List, Any, Literal, Optional


SeverityLevel = Literal["low", "medium", "high"]


class IssueDetected(BaseModel):
    field: str
    issue: str
    severity: SeverityLevel


class QualityRequest(BaseModel):
    demographics: Dict[str, Any]
    medications: List[str] = []
    allergies: List[str] = []
    conditions: List[str] = []
    vital_signs: Dict[str, Any] = {}
    last_updated: Optional[str] = None


class QualityBreakdown(BaseModel):
    completeness: int
    accuracy: int
    timeliness: int
    clinical_plausibility: int


class QualityResponse(BaseModel):
    overall_score: int
    breakdown: QualityBreakdown
    issues_detected: List[IssueDetected]