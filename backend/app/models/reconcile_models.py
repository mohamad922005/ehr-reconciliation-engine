from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Dict, Any


ReliabilityLevel = Literal["high", "medium", "low"]


class PatientContext(BaseModel):
    age: Optional[int] = Field(default=None, ge=0, le=130)
    conditions: List[str] = []
    recent_labs: Dict[str, Any] = {}


class MedicationSource(BaseModel):
    system: str
    medication: str
    last_updated: Optional[str] = None
    last_filled: Optional[str] = None
    source_reliability: ReliabilityLevel


class MedicationReconcileRequest(BaseModel):
    patient_context: PatientContext
    sources: List[MedicationSource] = Field(..., min_length=1)


class MedicationReconcileResponse(BaseModel):
    reconciled_medication: str
    confidence_score: float
    reasoning: str
    recommended_actions: List[str]
    clinical_safety_check: str