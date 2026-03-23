from app.models.reconcile_models import MedicationReconcileRequest
from app.utils.scoring import RELIABILITY_POINTS, recency_points
from app.services.llm_service import generate_reconciliation_reasoning


def _safety_check(medication: str, patient_context) -> tuple[str, list[str], str]:
    actions = []
    safety = "PASSED"
    reasoning_note = ""

    egfr = patient_context.recent_labs.get("eGFR") if patient_context and patient_context.recent_labs else None

    if "metformin" in medication.lower() and egfr is not None:
        if egfr < 30:
            safety = "REVIEW"
            actions.append("Urgent clinician review: metformin may be inappropriate with severely reduced kidney function")
            reasoning_note = " Severe renal impairment may affect metformin safety."
        elif egfr < 45:
            actions.append("Review renal dosing appropriateness for metformin")
            reasoning_note = " Reduced kidney function may justify dose adjustment."

    return safety, actions, reasoning_note


def reconcile_medication(payload: MedicationReconcileRequest) -> dict:
    scored_sources = []

    for source in payload.sources:
        primary_date = source.last_updated or source.last_filled
        score = RELIABILITY_POINTS.get(source.source_reliability, 1) + recency_points(primary_date)

        if "pharmacy" in source.system.lower():
            score += 1
        if "primary care" in source.system.lower():
            score += 1

        scored_sources.append({
            "system": source.system,
            "medication": source.medication,
            "score": score,
            "date": primary_date,
            "reliability": source.source_reliability,
        })

    scored_sources.sort(key=lambda x: x["score"], reverse=True)
    best = scored_sources[0]

    safety_check, recommended_actions, safety_note = _safety_check(
        best["medication"], payload.patient_context
    )

    confidence_score = min(0.99, max(0.50, 0.55 + (best["score"] * 0.05)))

    base_reasoning = (
        f'{best["system"]} provided the highest-confidence record based on source reliability '
        f'and recency. Selected medication: {best["medication"]}.'
        f'{safety_note}'
    )

    if not recommended_actions:
        recommended_actions = [
            f'Confirm active medication list reflects "{best["medication"]}"',
            "Review conflicting systems and update outdated records",
        ]
    else:
        recommended_actions.insert(0, "Review conflicting records across source systems")

    llm_result = generate_reconciliation_reasoning(
        payload.model_dump(),
        best["medication"]
    )

    return {
        "reconciled_medication": best["medication"],
        "confidence_score": round(confidence_score, 2),
        "reasoning": llm_result.get("reasoning", base_reasoning),
        "recommended_actions": llm_result.get("recommended_actions", recommended_actions),
        "clinical_safety_check": llm_result.get("clinical_safety_check", safety_check),
    }