from datetime import date, datetime, timedelta

from app.services.scheduling import find_slots, free_windows, merge
from app.services.timeutil import to_utc_naive


def L(y, m, d, h=0, mi=0):
    """Manila wall time -> naive UTC."""
    return to_utc_naive(datetime(y, m, d, h, mi))


def test_merge_overlapping():
    a = [(L(2030, 1, 1, 9), L(2030, 1, 1, 11)), (L(2030, 1, 1, 10), L(2030, 1, 1, 12)), (L(2030, 1, 1, 13), L(2030, 1, 1, 14))]
    assert merge(a) == [(L(2030, 1, 1, 9), L(2030, 1, 1, 12)), (L(2030, 1, 1, 13), L(2030, 1, 1, 14))]


def test_free_windows_respect_busy_and_min_duration():
    busy = [(L(2030, 1, 1, 12), L(2030, 1, 1, 18))]
    out = free_windows(
        busy,
        first_day=date(2030, 1, 1),
        days=1,
        earliest_hour=9,
        latest_hour=22,
        min_duration=timedelta(hours=2),
        now=L(2029, 12, 31),
    )
    assert out == [(L(2030, 1, 1, 9), L(2030, 1, 1, 12)), (L(2030, 1, 1, 18), L(2030, 1, 1, 22))]


def test_short_gaps_are_dropped():
    busy = [(L(2030, 1, 1, 9), L(2030, 1, 1, 21, 30))]
    out = free_windows(
        busy, first_day=date(2030, 1, 1), days=1, earliest_hour=9, latest_hour=22,
        min_duration=timedelta(hours=1), now=L(2029, 12, 31),
    )
    assert out == []


def test_past_time_is_never_suggested():
    now = L(2030, 1, 1, 14, 10)
    out = free_windows([], first_day=date(2030, 1, 1), days=1, earliest_hour=9, latest_hour=22,
                       min_duration=timedelta(hours=1), now=now)
    assert out == [(L(2030, 1, 1, 14, 30), L(2030, 1, 1, 22))]


def test_event_crossing_midnight_blocks_next_morning():
    busy = [(L(2030, 1, 1, 23), L(2030, 1, 2, 10))]
    out = free_windows(busy, first_day=date(2030, 1, 2), days=1, earliest_hour=9, latest_hour=22,
                       min_duration=timedelta(hours=1), now=L(2029, 12, 31))
    assert out == [(L(2030, 1, 2, 10), L(2030, 1, 2, 22))]


def test_weekend_and_holiday_score_higher():
    # 2030-01-05 is a Saturday, 2030-01-07 a Monday
    kw = dict(busy=[], days=3, earliest_hour=9, latest_hour=22, duration_minutes=120, now=L(2030, 1, 4), limit=10)
    slots = find_slots(first_day=date(2030, 1, 5), holidays=set(), **kw)
    sat, mon = slots[0], slots[2]
    assert "weekend" in sat.tags and sat.score > mon.score
    held = find_slots(first_day=date(2030, 1, 5), holidays={date(2030, 1, 7)}, **kw)
    assert "holiday" in held[2].tags and held[2].score > mon.score
