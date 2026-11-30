"""Place discovery for the Philippines.

Primary: OpenStreetMap via the Overpass API (free, no key, decent coverage in Metro Manila/Cebu/Davao).
Optional: Foursquare Places (set FOURSQUARE_API_KEY) for ratings and price levels; falls back to OSM on error.
"""
import logging
import math

from app.config import get_settings
from app.schemas import Place, Weather
from app.services.http import cache_get, cache_set, client

log = logging.getLogger(__name__)

# kind -> (osm key, values). Exact matches are used instead of regexes: the public Overpass server
# answers those in seconds, while regex filters over a city-sized radius routinely time out.
OSM_FILTERS: dict[str, list[tuple[str, list[str]]]] = {
    "food": [("amenity", ["restaurant", "fast_food", "food_court"])],
    "coffee": [("amenity", ["cafe"])],
    "drinks": [("amenity", ["bar", "pub"])],
    "park": [("leisure", ["park", "garden"])],
    "activity": [
        ("leisure", ["bowling_alley", "escape_game", "amusement_arcade"]),
        ("amenity", ["cinema", "karaoke_box"]),
        ("tourism", ["museum", "attraction", "zoo", "aquarium", "theme_park"]),
    ],
}
OSM_FILTERS["any"] = [f for k in ("food", "coffee", "drinks", "park", "activity") for f in OSM_FILTERS[k]]

# Foursquare category ids (legacy numeric taxonomy; unverified against the live API, adjust if results look off)
FSQ_CATEGORIES = {
    "food": "13065",
    "coffee": "13032",
    "drinks": "13003",
    "park": "16032",
    "activity": "10000",
    "any": "13065,13032,13003,16032,10000",
}

OUTDOOR_KINDS = {"park"}
OVERPASS_MIRRORS = ("https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter")


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    p1, p2 = math.radians(lat1), math.radians(lat2)
    a = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lng2 - lng1) / 2) ** 2
    return 6371.0 * 2 * math.asin(math.sqrt(a))


def _osm_kind(tags: dict) -> str:
    amenity, leisure = tags.get("amenity"), tags.get("leisure")
    if amenity == "cafe":
        return "coffee"
    if amenity in ("bar", "pub", "biergarten"):
        return "drinks"
    if amenity in ("restaurant", "fast_food", "food_court"):
        return "food"
    if leisure in ("park", "garden", "playground"):
        return "park"
    return "activity"


def _osm_search(lat: float, lng: float, kind: str, radius_m: int) -> list[Place]:
    key = f"osm:{round(lat, 3)}:{round(lng, 3)}:{kind}:{radius_m}"
    if (hit := cache_get(key)) is not None:
        return hit
    around = f"(around:{radius_m},{lat},{lng})"
    body = "".join(
        f'{el}["{k}"="{v}"]{around};' for k, values in OSM_FILTERS[kind] for v in values for el in ("node", "way")
    )
    query = f"[out:json][timeout:25];({body});out center 120;"
    elements = None
    with client(25.0) as c:
        for url in (get_settings().overpass_url, *OVERPASS_MIRRORS):  # the public instances are often overloaded
            try:
                r = c.post(url, data={"data": query})
                r.raise_for_status()
                elements = r.json().get("elements", [])
                break
            except Exception as exc:
                log.warning("Overpass %s failed: %s", url, exc)
    if elements is None:
        raise RuntimeError("all Overpass endpoints failed")
    places: list[Place] = []
    for el in elements:
        tags = el.get("tags", {})
        plat = el.get("lat") or el.get("center", {}).get("lat")
        plng = el.get("lon") or el.get("center", {}).get("lon")
        if plat is None or plng is None or not tags.get("name"):
            continue
        k = _osm_kind(tags)
        extra = []
        if k in OUTDOOR_KINDS or tags.get("outdoor_seating") == "yes":
            extra.append("outdoor")
        if tags.get("air_conditioning") == "yes":
            extra.append("aircon")
        if tags.get("wheelchair") == "yes":
            extra.append("accessible")
        places.append(
            Place(
                id=f"osm:{el['type']}/{el['id']}",
                name=tags["name"],
                kind=k,
                cuisine=(tags.get("cuisine") or "").replace(";", ", ").replace("_", " ") or None,
                lat=plat,
                lng=plng,
                distance_km=round(haversine_km(lat, lng, plat, plng), 2),
                tags=extra,
                source="openstreetmap",
            )
        )
    cache_set(key, places, 6 * 3600)
    return places


def _fsq_kind(categories: list[str]) -> str:
    label = " ".join(categories).lower()
    if "coffee" in label or "café" in label:
        return "coffee"
    if any(w in label for w in ("bar", "pub", "nightlife")):
        return "drinks"
    if any(w in label for w in ("park", "garden", "beach", "trail")):
        return "park"
    if any(w in label for w in ("restaurant", "food", "diner", "bakery")):
        return "food"
    return "activity"


def _fsq_search(lat: float, lng: float, kind: str, radius_m: int, limit: int) -> list[Place]:
    with client() as c:
        r = c.get(
            "https://places-api.foursquare.com/places/search",
            headers={
                "Authorization": f"Bearer {get_settings().foursquare_api_key}",
                "X-Places-Api-Version": "2025-06-17",
                "Accept": "application/json",
            },
            params={
                "ll": f"{lat},{lng}",
                "radius": radius_m,
                "fsq_category_ids": FSQ_CATEGORIES[kind],
                "limit": min(limit * 3, 50),
                "sort": "RELEVANCE",
                "fields": "fsq_place_id,name,latitude,longitude,distance,categories,rating,price",
            },
        )
        r.raise_for_status()
    out = []
    for p in r.json().get("results", []):
        if p.get("latitude") is None or p.get("longitude") is None:
            continue
        cats = [c["name"] for c in p.get("categories", [])]
        k = _fsq_kind(cats)
        dist = p.get("distance")
        out.append(
            Place(
                id=f"fsq:{p.get('fsq_place_id')}",
                name=p["name"],
                kind=k,
                cuisine=cats[0] if cats else None,
                lat=p["latitude"],
                lng=p["longitude"],
                distance_km=round(dist / 1000, 2) if dist is not None else round(haversine_km(lat, lng, p["latitude"], p["longitude"]), 2),
                rating=round(p["rating"] / 2, 1) if p.get("rating") else None,  # Foursquare rates out of 10
                price="₱" * int(p["price"]) if p.get("price") else None,
                tags=["outdoor"] if k in OUTDOOR_KINDS else [],
                source="foursquare",
            )
        )
    return out


def search_places(lat: float, lng: float, kind: str, radius_m: int, limit: int) -> list[Place]:
    if get_settings().foursquare_api_key:
        try:
            if places := _fsq_search(lat, lng, kind, radius_m, limit):
                return places
        except Exception as exc:
            log.warning("Foursquare failed, falling back to OSM: %s", exc)
    try:
        return _osm_search(lat, lng, kind, radius_m)
    except Exception as exc:
        log.warning("Overpass failed: %s", exc)
        return []


def rank_places(places: list[Place], *, start_hour: int, weather: Weather | None, limit: int) -> list[Place]:
    """Heuristic ranking: close, well-rated, suited to the weather and the time of day."""

    def score(p: Place) -> float:
        s = -(p.distance_km or 5) * 0.6 + (p.rating or 0) * 0.8 + (0.3 if p.cuisine else 0)
        if weather:
            outdoor = p.kind in OUTDOOR_KINDS or "outdoor" in p.tags
            if outdoor:
                s += 0.5 if weather.outdoor_friendly else -3
            elif not weather.outdoor_friendly:
                s += 0.5
        if start_hour < 11:
            s += 1.0 if p.kind in ("coffee", "food", "park") else -0.5
        elif start_hour < 14:
            s += 1.0 if p.kind == "food" else 0
        elif start_hour < 17:
            s += 1.0 if p.kind in ("coffee", "activity", "park") else 0
        else:
            s += 1.0 if p.kind in ("food", "drinks", "activity") else -1.0 if p.kind == "park" else 0
        return s

    # Keep variety: no single kind takes more than ~60% of the list.
    cap = max(2, math.ceil(limit * 0.6))
    out: list[Place] = []
    counts: dict[str, int] = {}
    for p in sorted(places, key=score, reverse=True):
        if counts.get(p.kind, 0) >= cap:
            continue
        counts[p.kind] = counts.get(p.kind, 0) + 1
        out.append(p)
        if len(out) == limit:
            break
    return out
