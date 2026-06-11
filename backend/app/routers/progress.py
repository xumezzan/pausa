from collections import Counter
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import Checkin, SosSession, SupportMessage, UrgeSession, User
from ..schemas import PatternsOut, WeekProgressOut

router = APIRouter(prefix="/progress", tags=["progress"])


def _week_ago() -> datetime:
    return datetime.now(timezone.utc) - timedelta(days=7)


@router.get("/week", response_model=WeekProgressOut)
def week_progress(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Сводка за 7 дней — наблюдения без стыда."""
    since = _week_ago()

    sos_completed = (
        db.query(SosSession)
        .filter(
            SosSession.initiated_by == user.id,
            SosSession.completed.is_(True),
            SosSession.created_at >= since,
        )
        .count()
    )
    pause_messages = (
        db.query(SupportMessage)
        .filter(
            SupportMessage.from_user_id == user.id,
            SupportMessage.message_type == "pause",
            SupportMessage.created_at >= since,
        )
        .count()
    )
    calmer = (
        db.query(Checkin)
        .filter(
            Checkin.user_id == user.id,
            Checkin.feeling.in_(["calm", "closer", "joy"]),
            Checkin.created_at >= since,
        )
        .count()
    )

    urges = (
        db.query(UrgeSession)
        .filter(UrgeSession.user_id == user.id, UrgeSession.created_at >= since)
        .all()
    )
    triggers = Counter(u.trigger for u in urges if u.trigger)
    actions = Counter(u.wanted_action for u in urges if u.wanted_action)

    return WeekProgressOut(
        pauses=sos_completed + pause_messages,
        calmer=calmer,
        respected=pause_messages,
        sos_completed=sos_completed,
        top_trigger=triggers.most_common(1)[0][0] if triggers else None,
        top_actions=[a for a, _ in actions.most_common(3)],
    )


@router.get("/patterns", response_model=PatternsOut)
def patterns(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    urges = db.query(UrgeSession).filter(UrgeSession.user_id == user.id).all()
    return PatternsOut(
        triggers=dict(Counter(u.trigger for u in urges if u.trigger)),
        actions=dict(Counter(u.wanted_action for u in urges if u.wanted_action)),
    )
