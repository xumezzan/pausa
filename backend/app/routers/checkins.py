from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import Checkin, User
from ..schemas import CheckinIn, CheckinOut
from ..services.couples import get_active_couple

router = APIRouter(prefix="/checkins", tags=["checkins"])


@router.post("", response_model=CheckinOut)
def create_checkin(
    body: CheckinIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    couple = get_active_couple(db, user.id)
    checkin = Checkin(
        user_id=user.id,
        couple_id=couple.id if couple else None,
        feeling=body.feeling,
        note=body.note,
    )
    db.add(checkin)
    db.commit()
    db.refresh(checkin)
    return checkin


@router.get("/recent", response_model=list[CheckinOut])
def recent_checkins(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Только свои check-in'ы — партнёр их не видит."""
    return (
        db.query(Checkin)
        .filter(Checkin.user_id == user.id)
        .order_by(Checkin.id.desc())
        .limit(20)
        .all()
    )
