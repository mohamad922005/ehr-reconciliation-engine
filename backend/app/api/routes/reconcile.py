from fastapi import APIRouter, Depends, HTTPException
from app.core.security import verify_api_key
from app.models.reconcile_models import (
    MedicationReconcileRequest,
    MedicationReconcileResponse,
)
from app.services.reconciliation_service import reconcile_medication

router = APIRouter(prefix="/api/reconcile", tags=["Reconciliation"])


@router.post("/medication", response_model=MedicationReconcileResponse, dependencies=[Depends(verify_api_key)])
def reconcile_medication_endpoint(payload: MedicationReconcileRequest):
    try:
        result = reconcile_medication(payload)
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Reconciliation failed: {str(exc)}")