from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, PlainSerializer, model_validator

ShareMode = Literal["off", "plans", "always"]


def _ser_dt(v: datetime) -> str:
    """Naive datetimes come from the DB and are UTC; always emit an explicit offset."""
    from datetime import timezone

    return (v.replace(tzinfo=timezone.utc) if v.tzinfo is None else v).isoformat()


# Output datetimes: ISO-8601 with offset (e.g. 2026-10-17T06:00:00+00:00)
OutDT = Annotated[datetime, PlainSerializer(_ser_dt, return_type=str)]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# --- auth / users ---
class RegisterIn(BaseModel):
    email: EmailStr
    name: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=8, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(ORM):
    id: int
    email: EmailStr
    name: str
    color: str
    share_mode: ShareMode


class FriendOut(ORM):
    id: int
    name: str
    color: str


class UserPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=80)
    color: str | None = Field(default=None, pattern=r"^#[0-9a-fA-F]{6}$")
    share_mode: ShareMode | None = None


# --- friends ---
class FriendRequestIn(BaseModel):
    email: EmailStr


class FriendRequestOut(BaseModel):
    id: int
    user: FriendOut
    direction: Literal["incoming", "outgoing"]


# --- groups ---
class GroupIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    member_ids: list[int] = []


class GroupOut(BaseModel):
    id: int
    name: str
    member_ids: list[int]


# --- calendar ---
class EventIn(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    start: datetime
    end: datetime
    visibility: Literal["busy", "details"] = "busy"
    is_plan: bool = False

    @model_validator(mode="after")
    def _order(self):
        if self.end <= self.start:
            raise ValueError("end must be after start")
        return self


class EventOut(ORM):
    id: int
    title: str
    start: OutDT
    end: OutDT
    visibility: str
    is_plan: bool


class BusyBlock(BaseModel):
    start: OutDT
    end: OutDT
    title: str  # "Busy" unless the owner chose to share details


class FriendSchedule(BaseModel):
    friend: FriendOut
    busy: list[BusyBlock]


# --- availability / AI ---
class Slot(BaseModel):
    start: OutDT
    end: OutDT
    duration_minutes: int
    score: float
    tags: list[str] = []


class AvailabilityIn(BaseModel):
    friend_ids: list[int] = Field(min_length=1)
    duration_minutes: int = Field(default=120, ge=30, le=720)
    from_date: date | None = None
    horizon_days: int = Field(default=14, ge=1, le=60)
    earliest_hour: int = Field(default=9, ge=0, le=23)
    latest_hour: int = Field(default=22, ge=1, le=24)
    limit: int = Field(default=5, ge=1, le=20)


class SuggestIn(AvailabilityIn):
    prompt: str | None = Field(default=None, max_length=300, description='e.g. "weekend dinner, not too late"')


class SuggestOut(BaseModel):
    slots: list[Slot]
    best: Slot | None
    explanation: str
    ai_used: bool


# --- location ---
class LocationIn(BaseModel):
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)


class FriendLocation(BaseModel):
    friend: FriendOut
    lat: float
    lng: float
    updated_at: OutDT
    distance_km: float | None = None


# --- recommendations ---
class Place(BaseModel):
    id: str
    name: str
    kind: str
    cuisine: str | None = None
    lat: float
    lng: float
    distance_km: float | None = None
    rating: float | None = None
    price: str | None = None
    tags: list[str] = []
    source: str


class RecommendIn(BaseModel):
    start: datetime
    end: datetime
    friend_ids: list[int] = []
    lat: float | None = None
    lng: float | None = None
    kind: Literal["any", "food", "coffee", "drinks", "activity", "park"] = "any"
    radius_m: int = Field(default=3000, ge=500, le=15000)
    limit: int = Field(default=8, ge=1, le=20)


class Weather(BaseModel):
    summary: str
    rain_chance_pct: int | None = None
    temp_c: float | None = None
    outdoor_friendly: bool


class RecommendOut(BaseModel):
    center: LocationIn
    weather: Weather | None
    holiday: str | None
    places: list[Place]
    blurb: str | None
    ai_used: bool
