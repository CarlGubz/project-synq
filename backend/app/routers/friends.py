from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import and_, or_, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import current_user, friend_ids, require_friends
from app.models import Friendship, Group, GroupMember, User
from app.schemas import FriendOut, FriendRequestIn, FriendRequestOut, GroupIn, GroupOut

router = APIRouter(tags=["friends"])


def _between(a: int, b: int):
    return or_(
        and_(Friendship.requester_id == a, Friendship.addressee_id == b),
        and_(Friendship.requester_id == b, Friendship.addressee_id == a),
    )


@router.get("/friends", response_model=list[FriendOut])
def list_friends(user: User = Depends(current_user), db: Session = Depends(get_db)):
    ids = friend_ids(db, user.id)
    return list(db.scalars(select(User).where(User.id.in_(ids)).order_by(User.name))) if ids else []


@router.post("/friends/requests", response_model=FriendRequestOut, status_code=201)
def send_request(body: FriendRequestIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    target = db.scalar(select(User).where(User.email == body.email.lower()))
    if not target or target.id == user.id:
        # Same answer for "no such user" and "yourself".
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No user with that email")
    existing = db.scalar(select(Friendship).where(_between(user.id, target.id)))
    if existing:
        if existing.status == "pending" and existing.addressee_id == user.id:
            existing.status = "accepted"  # they already asked us: treat as accept
            db.commit()
            return FriendRequestOut(id=existing.id, user=target, direction="incoming")
        raise HTTPException(status.HTTP_409_CONFLICT, "Already connected or request pending")
    f = Friendship(requester_id=user.id, addressee_id=target.id)
    db.add(f)
    db.commit()
    return FriendRequestOut(id=f.id, user=target, direction="outgoing")


@router.get("/friends/requests", response_model=list[FriendRequestOut])
def pending_requests(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Friendship).where(
            Friendship.status == "pending",
            or_(Friendship.requester_id == user.id, Friendship.addressee_id == user.id),
        )
    ).all()
    out = []
    for f in rows:
        incoming = f.addressee_id == user.id
        other = db.get(User, f.requester_id if incoming else f.addressee_id)
        out.append(FriendRequestOut(id=f.id, user=other, direction="incoming" if incoming else "outgoing"))
    return out


@router.post("/friends/requests/{request_id}/accept", response_model=FriendOut)
def accept_request(request_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    f = db.get(Friendship, request_id)
    if not f or f.addressee_id != user.id or f.status != "pending":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Request not found")
    f.status = "accepted"
    db.commit()
    return db.get(User, f.requester_id)


@router.delete("/friends/{friend_id}", status_code=204)
def remove_friend(friend_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Unfriend a user, or decline / cancel a pending request with them."""
    f = db.scalar(select(Friendship).where(_between(user.id, friend_id)))
    if not f:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not connected")
    db.delete(f)
    db.commit()


# --- groups (the frontend's "Dad's side / Best friends" circles) ---
def _group_out(db: Session, g: Group) -> GroupOut:
    ids = list(db.scalars(select(GroupMember.user_id).where(GroupMember.group_id == g.id)))
    return GroupOut(id=g.id, name=g.name, member_ids=ids)


@router.get("/groups", response_model=list[GroupOut])
def list_groups(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return [_group_out(db, g) for g in db.scalars(select(Group).where(Group.owner_id == user.id))]


@router.post("/groups", response_model=GroupOut, status_code=201)
def create_group(body: GroupIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    members = require_friends(db, user, body.member_ids)
    g = Group(owner_id=user.id, name=body.name)
    db.add(g)
    db.flush()
    db.add_all(GroupMember(group_id=g.id, user_id=m.id) for m in members)
    db.commit()
    return _group_out(db, g)


@router.delete("/groups/{group_id}", status_code=204)
def delete_group(group_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    g = db.get(Group, group_id)
    if not g or g.owner_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Group not found")
    db.query(GroupMember).filter_by(group_id=g.id).delete()
    db.delete(g)
    db.commit()
