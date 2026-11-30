from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import current_user, friend_ids
from app.models import Event, Location, User
from app.schemas import FriendLocation, FriendOut, LocationIn
from app.services.places import haversine_km
from app.services.timeutil import now_utc_naive

router = APIRouter(tags=["location"])

STALE_AFTER = timedelta(minutes=30)
PLAN_LEAD = timedelta(hours=3)  # in "plans" mode, share from 3h before a plan until it ends


@router.put("/location", status_code=204)
def update_location(body: LocationIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Called by the app while it is open. Stored regardless of share_mode; visibility is enforced on read."""
    loc = db.get(Location, user.id)
    if loc:
        loc.lat, loc.lng, loc.updated_at = body.lat, body.lng, now_utc_naive()
    else:
        db.add(Location(user_id=user.id, lat=body.lat, lng=body.lng, updated_at=now_utc_naive()))
    db.commit()


@router.delete("/location", status_code=204)
def clear_location(user: User = Depends(current_user), db: Session = Depends(get_db)):
    if loc := db.get(Location, user.id):
        db.delete(loc)
        db.commit()


def _sharing_now(db: Session, owner: User, now: datetime) -> bool:
    if owner.share_mode == "always":
        return True
    if owner.share_mode == "plans":
        upcoming = select(Event.id).where(
            Event.owner_id == owner.id, Event.is_plan, Event.start <= now + PLAN_LEAD, Event.end > now
        )
        return db.scalar(upcoming.limit(1)) is not None
    return False


@router.get("/location/friends", response_model=list[FriendLocation])
def friends_locations(user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Where connected friends are right now, honouring each friend's sharing mode. Stale pings are dropped."""
    ids = friend_ids(db, user.id)
    if not ids:
        return []
    now = now_utc_naive()
    mine = db.get(Location, user.id)
    out = []
    for friend in db.scalars(select(User).where(User.id.in_(ids))):
        loc = db.get(Location, friend.id)
        if not loc or now - loc.updated_at > STALE_AFTER or not _sharing_now(db, friend, now):
            continue
        out.append(
            FriendLocation(
                friend=FriendOut.model_validate(friend),
                lat=loc.lat,
                lng=loc.lng,
                updated_at=loc.updated_at,
                distance_km=round(haversine_km(mine.lat, mine.lng, loc.lat, loc.lng), 2) if mine else None,
            )
        )
    return sorted(out, key=lambda f: f.distance_km if f.distance_km is not None else 1e9)
