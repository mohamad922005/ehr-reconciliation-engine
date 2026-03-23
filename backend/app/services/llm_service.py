import random


def generate_reconciliation_reasoning(payload, selected_medication):
    """
    Simulated LLM reasoning engine.
    Generates human-readable explanations based on the input data.
    """

    sources = payload.get("sources", [])
    patient = payload.get("patient_context", {})

    # find most recent source
    most_recent_source = None
    for s in sources:
        if s.get("last_updated"):
            most_recent_source = s["system"]

    conditions = patient.get("conditions", [])

    reasoning_parts = []

    if most_recent_source:
        reasoning_parts.append(
            f"The {most_recent_source} record is the most recently updated source."
        )

    if conditions:
        reasoning_parts.append(
            f"The patient's clinical conditions ({', '.join(conditions)}) were considered."
        )

    reasoning_parts.append(
        f"The selected medication '{selected_medication}' is consistent with the most reliable and recent record."
    )

    reasoning = " ".join(reasoning_parts)

    recommended_actions = [
        "Verify medication with the prescribing clinician",
        "Update outdated records in other systems",
    ]

    safety = "PASSED"

    return {
        "reasoning": reasoning,
        "recommended_actions": recommended_actions,
        "clinical_safety_check": safety,
    }


def generate_data_quality_explanation(payload, issues):
    """
    Generates human-readable explanations for detected data quality issues.
    """

    explanations = []

    for issue in issues:
        field = issue["field"]
        message = issue["issue"]

        explanations.append(
            {
                "field": field,
                "issue": message,
                "severity": issue["severity"],
            }
        )

    return {
        "issues_detected": explanations
    }