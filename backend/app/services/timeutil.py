from datetime import date, datetime, timedelta, timezone, tzinfo
from functools import lru_cache
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.config import get_settings


@lru_cache
def local_tz() -> tzinfo:
    try:
        return ZoneInfo(get_settings().timezone)
    except ZoneInfoNotFoundError:
        return timezone(timedelta(hours=8))  # Philippines has no DST


def to_utc_naive(dt: datetime) -> datetime:
    """Aware -> UTC naive. Naive input is assumed to be local (Asia/Manila) wall time."""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=local_tz())
    return dt.astimezone(timezone.utc).replace(tzinfo=None)


def utc_naive_to_local(dt: datetime) -> datetime:
    return dt.replace(tzinfo=timezone.utc).astimezone(local_tz())


def local_today() -> date:
    return datetime.now(local_tz()).date()


def now_utc_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)
