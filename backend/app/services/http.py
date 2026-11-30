"""Tiny shared HTTP helper with an in-process TTL cache (external APIs are slow and rate-limited)."""
import time
from typing import Any

import httpx

from app.config import get_settings

_cache: dict[str, tuple[float, Any]] = {}


def cache_get(key: str) -> Any | None:
    hit = _cache.get(key)
    if hit and hit[0] > time.monotonic():
        return hit[1]
    return None


def cache_set(key: str, value: Any, ttl: float) -> None:
    if len(_cache) > 512:
        _cache.clear()
    _cache[key] = (time.monotonic() + ttl, value)


def client(timeout: float = 12.0) -> httpx.Client:
    return httpx.Client(timeout=timeout, headers={"User-Agent": get_settings().http_user_agent})
