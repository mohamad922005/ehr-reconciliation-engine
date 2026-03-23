from fastapi import APIRouter, Depends, HTTPException
from app.core.security import verify_api_key
from app.models.quality_models import QualityRequest, QualityResponse
from app.services.data_quality_service import validate_data_quality

router = APIRouter(prefix="/api/validate", tags=["Data Quality"])


@router.post("/data-quality", response_model=QualityResponse, dependencies=[Depends(verify_api_key)])
def validate_data_quality_endpoint(payload: QualityRequest):
    try:
        result = validate_data_quality(payload)
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Validation failed: {str(exc)}")