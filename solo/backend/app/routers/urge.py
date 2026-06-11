from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import ProgressStat, UrgeSession, User
from ..schemas import UrgeCompleteIn, UrgeOut, UrgeStartIn

router = APIRouter(prefix="/urge", tags=["urge"])


def upsert_daily_stat(db: Session, user_id: int, eased: bool, minutes: int, distraction: str):
    """Обновляет дневной агрегат progress_stats."""
    today = date.today()
    stat = (
        db.query(ProgressStat)
        .filter(ProgressStat.user_id == user_id, ProgressStat.date == today)
        .first()
    )
    if stat is None:
        # Значения задаём явно: default из mapped_column применяется только при INSERT.
        stat = ProgressStat(
            user_id=user_id, date=today, pauses_count=0, completed_count=0, total_minutes=0
        )
        db.add(stat)
    stat.pauses_count += 1
    if eased:
        stat.completed_count += 1
        stat.best_distraction = distraction
    stat.total_minutes += minutes


@router.post("/start", response_model=UrgeOut)
def start_urge(
    body: UrgeStartIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = UrgeSession(user_id=user.id, intensity=body.intensity, trigger=body.trigger)
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.patch("/{urge_id}/complete", response_model=UrgeOut)
def complete_urge(
    urge_id: int,
    body: UrgeCompleteIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = db.get(UrgeSession, urge_id)
    if session is None or session.user_id != user.id:
        raise HTTPException(status_code=404, detail="Сессия не найдена")
    session.completed = True
    session.result = body.result
    session.selected_distraction = body.selected_distraction
    upsert_daily_stat(
        db,
        user.id,
        eased=body.result in ("easier", "bit"),
        minutes=5,
        distraction=body.selected_distraction,
    )
    db.commit()
    db.refresh(session)
    return session


@router.get("/history", response_model=list[UrgeOut])
def urge_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(UrgeSession)
        .filter(UrgeSession.user_id == user.id)
        .order_by(UrgeSession.id.desc())
        .limit(50)
        .all()
    )
