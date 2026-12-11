"""Time helpers.

Every timestamp is stored in UTC. SQLite has no native timezone support, so the
database holds naive UTC values and the API serialises them with an explicit
``Z`` suffix so browsers never guess the zone.
"""
from datetime import datetime, timezone


def utcnow() -> datetime:
    """Current time as a naive UTC datetime, ready to store."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def to_utc_iso(value: datetime) -> str:
    """Render a stored (naive UTC) or aware datetime as ISO 8601 in UTC."""
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def ensure_utc_naive(value: datetime) -> datetime:
    """Convert an incoming datetime to naive UTC for storage."""
    if value.tzinfo is None:
        return value
    return value.astimezone(timezone.utc).replace(tzinfo=None)
