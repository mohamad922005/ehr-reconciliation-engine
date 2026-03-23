from datetime import datetime


RELIABILITY_POINTS = {
    "high": 3,
    "medium": 2,
    "low": 1,
}


def safe_parse_date(value: str | None):
    if not value:
        return None
    try:
        return datetime.strptime(value, "%Y-%m-%d")
    except ValueError:
        return None


def recency_points(date_value: str | None) -> int:
    dt = safe_parse_date(date_value)
    if not dt:
        return 0

    days_old = (datetime.now() - dt).days

    if days_old <= 30:
        return 3
    if days_old <= 180:
        return 2
    if days_old <= 365:
        return 1
    return 0


def clamp_score(value: int, low: int = 0, high: int = 100) -> int:
    return max(low, min(high, value))