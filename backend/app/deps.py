from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Friendship, User
from app.security import decode_access_token

_bearer = HTTPBearer(auto_error=False)


def current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: Session = Depends(get_db),
) -> User:
    user_id = decode_access_token(creds.credentials) if creds else None
    user = db.get(User, user_id) if user_id else None
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or missing token")
    return user


def friend_ids(db: Session, user_id: int) -> set[int]:
    rows = db.scalars(
        select(Friendship).where(
            Friendship.status == "accepted",
            or_(Friendship.requester_id == user_id, Friendship.addressee_id == user_id),
        )
    )
    return {f.addressee_id if f.requester_id == user_id else f.requester_id for f in rows}


def require_friends(db: Session, user: User, ids: list[int]) -> list[User]:
    """Return the requested users, 403 if any is not an accepted friend of `user`."""
    wanted = set(ids)
    if not wanted <= friend_ids(db, user.id):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only use people you are connected with")
    return list(db.scalars(select(User).where(User.id.in_(wanted)))) if wanted else []
