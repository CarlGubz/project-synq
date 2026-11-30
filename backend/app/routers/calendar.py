from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import current_user, friend_ids as all_friend_ids, require_friends
from app.models import Event, User
from app.schemas import BusyBlock, EventIn, EventOut, FriendOut, FriendSchedule
from app.services.timeutil import to_utc_naive

router = APIRouter(tags=["calendar"])


def busy_for(db: Session, user_ids: list[int], start: datetime, end: datetime) -> dict[int, list[Event]]:
    """Events overlapping [start, end) (naive UTC), grouped by owner."""
    out: dict[int, list[Event]] = {i: [] for i in user_ids}
    rows = db.scalars(
        select(Event).where(Event.owner_id.in_(user_ids), Event.start < end, Event.end > start).order_by(Event.start)
    )
    for e in rows:
        out[e.owner_id].append(e)
    return out


@router.get("/calendar/events", response_model=list[EventOut])
def my_events(
    start: datetime | None = None,
    end: datetime | None = None,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    q = select(Event).where(Event.owner_id == user.id).order_by(Event.start)
    if start:
        q = q.where(Event.end > to_utc_naive(start))
    if end:
        q = q.where(Event.start < to_utc_naive(end))
    return list(db.scalars(q))


@router.post("/calendar/events", response_model=EventOut, status_code=201)
def create_event(body: EventIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    e = Event(
        owner_id=user.id,
        title=body.title,
        start=to_utc_naive(body.start),
        end=to_utc_naive(body.end),
        visibility=body.visibility,
        is_plan=body.is_plan,
    )
    db.add(e)
    db.commit()
    return e


@router.put("/calendar/events/{event_id}", response_model=EventOut)
def update_event(event_id: int, body: EventIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    e = db.get(Event, event_id)
    if not e or e.owner_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
    e.title, e.visibility, e.is_plan = body.title, body.visibility, body.is_plan
    e.start, e.end = to_utc_naive(body.start), to_utc_naive(body.end)
    db.commit()
    return e


@router.delete("/calendar/events/{event_id}", status_code=204)
def delete_event(event_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    e = db.get(Event, event_id)
    if not e or e.owner_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
    db.delete(e)
    db.commit()


@router.get("/calendar/friends", response_model=list[FriendSchedule])
def friends_schedule(
    start: datetime,
    end: datetime,
    friend_ids: list[int] = Query(default=[]),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    """Friends' busy blocks (titles hidden unless the owner chose 'details'). Omit friend_ids for all friends."""
    ids = friend_ids or sorted(all_friend_ids(db, user.id))
    friends = require_friends(db, user, ids)
    grouped = busy_for(db, [f.id for f in friends], to_utc_naive(start), to_utc_naive(end))
    return [
        FriendSchedule(
            friend=FriendOut.model_validate(f),
            busy=[
                BusyBlock(start=ev.start, end=ev.end, title=ev.title if ev.visibility == "details" else "Busy")
                for ev in grouped[f.id]
            ],
        )
        for f in friends
    ]
