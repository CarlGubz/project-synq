"""Holidays + weather for the Philippines (both free, no API key)."""
import logging
from datetime import date, datetime, timedelta

from app.config import get_settings
from app.schemas import Weather
from app.services.http import cache_get, cache_set, client
from app.services.timeutil import local_tz, local_today, utc_naive_to_local

log = logging.getLogger(__name__)


def ph_holidays(year: int) -> dict[date, str]:
    """Public holidays from Nager.Date. Returns {} on failure (scheduling still works)."""
    key = f"hol:{year}"
    if (hit := cache_get(key)) is not None:
        return hit
    try:
        with client() as c:
            r = c.get(f"{get_settings().holidays_url}/{year}/PH")
            r.raise_for_status()
            out = {date.fromisoformat(h["date"]): h.get("localName") or h["name"] for h in r.json()}
    except Exception as exc:
        log.warning("Holiday lookup failed: %s", exc)
        return {}
    cache_set(key, out, 24 * 3600)
    return out


def holidays_between(start: date, end: date) -> dict[date, str]:
    out: dict[date, str] = {}
    for y in range(start.year, end.year + 1):
        out.update({d: n for d, n in ph_holidays(y).items() if start <= d <= end})
    return out


def forecast(lat: float, lng: float, start: datetime, end: datetime) -> Weather | None:
    """Rain/temperature for a window (naive UTC in). Open-Meteo covers ~16 days ahead."""
    ls, le = utc_naive_to_local(start), utc_naive_to_local(end)
    if ls.date() > local_today() + timedelta(days=15):
        return None
    key = f"wx:{round(lat, 2)}:{round(lng, 2)}:{ls.date()}"
    data = cache_get(key)
    if data is None:
        try:
            with client() as c:
                r = c.get(
                    get_settings().open_meteo_url,
                    params={
                        "latitude": lat,
                        "longitude": lng,
                        "hourly": "temperature_2m,precipitation_probability",
                        "timezone": str(local_tz()),
                        "start_date": ls.date().isoformat(),
                        "end_date": ls.date().isoformat(),
                    },
                )
                r.raise_for_status()
                data = r.json()["hourly"]
        except Exception as exc:
            log.warning("Weather lookup failed: %s", exc)
            return None
        cache_set(key, data, 3 * 3600)
    hours = [
        (p, t)
        for ts, p, t in zip(data["time"], data["precipitation_probability"], data["temperature_2m"])
        if ls.replace(minute=0, second=0, microsecond=0, tzinfo=None) <= datetime.fromisoformat(ts) < le.replace(tzinfo=None) + timedelta(hours=1)
        and p is not None
    ]
    if not hours:
        return None
    rain = max(p for p, _ in hours)
    temp = round(sum(t for _, t in hours) / len(hours), 1)
    outdoor = rain < 40 and temp < 35
    summary = ("Likely rain" if rain >= 60 else "Chance of showers" if rain >= 30 else "Mostly dry") + (", very hot" if temp >= 35 else "")
    return Weather(summary=summary, rain_chance_pct=int(rain), temp_c=temp, outdoor_friendly=outdoor)
