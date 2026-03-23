from datetime import datetime
from app.models.quality_models import QualityResponse, QualityBreakdown, IssueDetected
from app.utils.scoring import clamp_score
from app.services.llm_service import generate_data_quality_explanation


def _parse_bp(bp_value: str):
    try:
        systolic, diastolic = bp_value.split("/")
        return int(systolic), int(diastolic)
    except Exception:
        return None, None


def validate_data_quality(payload) -> dict:
    completeness = 100
    accuracy = 100
    timeliness = 100
    clinical_plausibility = 100

    issues: list[IssueDetected] = []

    demographics = payload.demographics or {}

    if not demographics.get("name"):
        completeness -= 20
        issues.append(IssueDetected(
            field="demographics.name",
            issue="Patient name is missing",
            severity="high"
        ))

    if not demographics.get("dob"):
        completeness -= 15
        issues.append(IssueDetected(
            field="demographics.dob",
            issue="Date of birth is missing",
            severity="high"
        ))

    if payload.allergies == []:
        completeness -= 20
        issues.append(IssueDetected(
            field="allergies",
            issue="No allergies documented - likely incomplete",
            severity="medium"
        ))

    bp = payload.vital_signs.get("blood_pressure")
    if bp:
        systolic, diastolic = _parse_bp(bp)
        if systolic is None or diastolic is None:
            accuracy -= 20
            issues.append(IssueDetected(
                field="vital_signs.blood_pressure",
                issue="Blood pressure format is invalid",
                severity="high"
            ))
        else:
            if systolic > 300 or diastolic > 200 or systolic < 50 or diastolic < 30:
                clinical_plausibility -= 60
                accuracy -= 30
                issues.append(IssueDetected(
                    field="vital_signs.blood_pressure",
                    issue=f"Blood pressure {bp} is physiologically implausible",
                    severity="high"
                ))

    heart_rate = payload.vital_signs.get("heart_rate")
    if heart_rate is not None:
        try:
            hr = int(heart_rate)
            if hr < 20 or hr > 250:
                clinical_plausibility -= 40
                issues.append(IssueDetected(
                    field="vital_signs.heart_rate",
                    issue=f"Heart rate {hr} is physiologically implausible",
                    severity="high"
                ))
        except Exception:
            accuracy -= 15
            issues.append(IssueDetected(
                field="vital_signs.heart_rate",
                issue="Heart rate must be numeric",
                severity="medium"
            ))

    if payload.last_updated:
        try:
            last_updated_dt = datetime.strptime(payload.last_updated, "%Y-%m-%d")
            months_old = (datetime.now() - last_updated_dt).days / 30
            if months_old > 6:
                timeliness -= 30
                issues.append(IssueDetected(
                    field="last_updated",
                    issue="Data is 6+ months old",
                    severity="medium"
                ))
        except ValueError:
            accuracy -= 15
            issues.append(IssueDetected(
                field="last_updated",
                issue="last_updated must be in YYYY-MM-DD format",
                severity="medium"
            ))

    completeness = clamp_score(completeness)
    accuracy = clamp_score(accuracy)
    timeliness = clamp_score(timeliness)
    clinical_plausibility = clamp_score(clinical_plausibility)

    overall_score = round(
        (completeness + accuracy + timeliness + clinical_plausibility) / 4
    )

    llm_result = generate_data_quality_explanation(
        payload.model_dump(),
        [issue.model_dump() for issue in issues]
    )

    response = QualityResponse(
        overall_score=overall_score,
        breakdown=QualityBreakdown(
            completeness=completeness,
            accuracy=accuracy,
            timeliness=timeliness,
            clinical_plausibility=clinical_plausibility,
        ),
        issues_detected=[
            IssueDetected(**issue) for issue in llm_result.get(
                "issues_detected",
                [issue.model_dump() for issue in issues]
            )
        ],
    )

    return response.model_dump()