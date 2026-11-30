"""Deterministic free-time finder. The LLM never invents times; it only ranks/explains these slots."""
from datetime import date, datetime, time, timedelta

from app.schemas import Slot
from app.services.timeutil import local_tz, to_utc_naive, utc_naive_to_local

Interval = tuple[datetime, datetime]  # naive UTC
STEP = timedelta(minutes=30)


def merge(intervals: list[Interval]) -> list[Interval]:
    out: list[Interval] = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out


def _ceil_step(dt: datetime) -> datetime:
    rem = (dt - dt.replace(hour=0, minute=0, second=0, microsecond=0)) % STEP
    return dt if not rem else dt + (STEP - rem)


def free_windows(
    busy: list[Interval],
    *,
    first_day: date,
    days: int,
    earliest_hour: int,
    latest_hour: int,
    min_duration: timedelta,
    now: datetime,
) -> list[Interval]:
    """Gaps (naive UTC) inside the daily window where nobody in `busy` is occupied."""
    busy = merge(busy)
    tz = local_tz()
    result: list[Interval] = []
    for i in range(days):
        day = first_day + timedelta(days=i)
        w_start = to_utc_naive(datetime.combine(day, time(earliest_hour), tzinfo=tz))
        end_day, end_t = (day + timedelta(days=1), time(0)) if latest_hour >= 24 else (day, time(latest_hour))
        w_end = to_utc_naive(datetime.combine(end_day, end_t, tzinfo=tz))
        cursor = _ceil_step(max(w_start, now))
        for b_s, b_e in busy:
            if b_e <= cursor:
                continue
            if b_s >= w_end:
                break
            if b_s > cursor and min(b_s, w_end) - cursor >= min_duration:
                result.append((cursor, min(b_s, w_end)))
            cursor = max(cursor, _ceil_step(b_e))
        if w_end - cursor >= min_duration:
            result.append((cursor, w_end))
    return result


def score_window(start: datetime, end: datetime, duration: timedelta, today: date, holidays: set[date]) -> tuple[float, list[str]]:
    ls, le = utc_naive_to_local(start), utc_naive_to_local(end)
    tags: list[str] = []
    score = 1.0
    if ls.weekday() >= 5:
        score += 2.0
        tags.append("weekend")
    if ls.date() in holidays:
        score += 2.0
        tags.append("holiday")
    elif (ls.date() + timedelta(days=1)) in holidays and ls.weekday() < 5:
        score += 0.5  # eve of a holiday: nobody has work tomorrow
        tags.append("holiday-eve")
    if ls.hour < 12:
        tags.append("morning")
    day0 = ls.replace(hour=0, minute=0, second=0, microsecond=0)
    if ls < day0 + timedelta(hours=21) and le > day0 + timedelta(hours=17):
        score += 1.0
        tags.append("evening")
    extra_hours = max(0.0, ((end - start) - duration).total_seconds() / 3600)
    score += min(extra_hours, 4) * 0.25
    score -= 0.05 * max(0, (ls.date() - today).days)
    return round(score, 2), tags


def find_slots(
    busy: list[Interval],
    *,
    first_day: date,
    days: int,
    earliest_hour: int,
    latest_hour: int,
    duration_minutes: int,
    now: datetime,
    holidays: set[date],
    limit: int,
) -> list[Slot]:
    duration = timedelta(minutes=duration_minutes)
    windows = free_windows(
        busy,
        first_day=first_day,
        days=days,
        earliest_hour=earliest_hour,
        latest_hour=latest_hour,
        min_duration=duration,
        now=now,
    )
    slots = []
    for s, e in windows:
        score, tags = score_window(s, e, duration, first_day, holidays)
        slots.append(Slot(start=s, end=e, duration_minutes=int((e - s).total_seconds() // 60), score=score, tags=tags))
    # Best `limit` by score, then presented chronologically for stable UI.
    best = sorted(slots, key=lambda x: (-x.score, x.start))[:limit]
    return sorted(best, key=lambda x: x.start)
