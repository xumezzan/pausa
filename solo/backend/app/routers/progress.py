from collections import Counter
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import DistractionSession, UrgeSession, User
from ..schemas import DayProgressOut, PatternsOut, WeekProgressOut

router = APIRouter(prefix="/progress", tags=["progress"])


def _since(days: int) -> datetime:
    return datetime.now(timezone.utc) - timedelta(days=days)


def _summarize(urges: list[UrgeSession], minutes: int) -> WeekProgressOut:
    triggers = Counter(u.trigger for u in urges if u.trigger)
    helped = Counter(
        u.selected_distraction
        for u in urges
        if u.selected_distraction and u.result in ("easier", "bit")
    )
    return WeekProgressOut(
        pauses=len(urges),
        eased=sum(1 for u in urges if u.result in ("easier", "bit")),
        top_trigger=triggers.most_common(1)[0][0] if triggers else None,
        best_distraction=helped.most_common(1)[0][0] if helped else None,
        total_minutes=minutes,
    )


def _completed_urges(db: Session, user_id: int, days: int) -> list[UrgeSession]:
    return (
        db.query(UrgeSession)
        .filter(
            UrgeSession.user_id == user_id,
            UrgeSession.completed.is_(True),
            UrgeSession.created_at >= _since(days),
        )
        .all()
    )


def _minutes(db: Session, user_id: int, days: int) -> int:
    sessions = (
        db.query(DistractionSession)
        .filter(
            DistractionSession.user_id == user_id,
            DistractionSession.completed.is_(True),
            DistractionSession.created_at >= _since(days),
        )
        .all()
    )
    seconds = sum(s.duration_seconds or 0 for s in sessions)
    # Каждая завершённая SOS-пауза ≈ 5 минут удержания.
    urge_minutes = len(_completed_urges(db, user_id, days)) * 5
    return urge_minutes + round(seconds / 60)


@router.get("/today", response_model=DayProgressOut)
def today_progress(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    urges = _completed_urges(db, user.id, 1)
    return DayProgressOut(
        pauses=len(urges),
        eased=sum(1 for u in urges if u.result in ("easier", "bit")),
        total_minutes=_minutes(db, user.id, 1),
    )


@router.get("/week", response_model=WeekProgressOut)
def week_progress(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _summarize(_completed_urges(db, user.id, 7), _minutes(db, user.id, 7))


@router.get("/patterns", response_model=PatternsOut)
def patterns(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    urges = db.query(UrgeSession).filter(UrgeSession.user_id == user.id).all()
    return PatternsOut(
        triggers=dict(Counter(u.trigger for u in urges if u.trigger)),
        distractions=dict(
            Counter(u.selected_distraction for u in urges if u.selected_distraction)
        ),
    )
