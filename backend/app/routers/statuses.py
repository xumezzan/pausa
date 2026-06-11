from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..core.config import settings
from ..deps import get_current_user, get_db
from ..models import Status, User
from ..schemas import MyStatusOut, PartnerStatusOut, StatusesCurrentOut, StatusIn
from ..services.couples import get_active_couple, get_partner

router = APIRouter(prefix="/statuses", tags=["statuses"])


def _current_status(db: Session, user_id: int) -> Status | None:
    """Последний не устаревший статус пользователя."""
    now = datetime.now(timezone.utc)
    status = (
        db.query(Status)
        .filter(Status.user_id == user_id)
        .order_by(Status.id.desc())
        .first()
    )
    if status is None:
        return None
    visible_until = status.visible_until
    # SQLite возвращает naive datetime — приводим к UTC для сравнения.
    if visible_until is not None and visible_until.tzinfo is None:
        visible_until = visible_until.replace(tzinfo=timezone.utc)
    if visible_until is not None and visible_until < now:
        return None
    return status


@router.post("", response_model=MyStatusOut)
def set_status(
    body: StatusIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    couple = get_active_couple(db, user.id)
    status = Status(
        user_id=user.id,
        couple_id=couple.id if couple else None,
        status_type=body.status_type,
        intensity=body.intensity,
        note=body.note,
        visible_until=datetime.now(timezone.utc) + timedelta(hours=settings.STATUS_TTL_HOURS),
    )
    db.add(status)
    db.commit()
    db.refresh(status)
    return MyStatusOut(status_type=status.status_type, created_at=status.created_at)


@router.get("/current", response_model=StatusesCurrentOut)
def get_current_statuses(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Мой статус + статус партнёра.

    Приватность: партнёру отдаются только status_type и created_at —
    intensity и note никогда не покидают личное пространство.
    """
    mine = _current_status(db, user.id)
    partner_status = None
    couple = get_active_couple(db, user.id)
    if couple:
        partner = get_partner(db, couple, user.id)
        if partner:
            ps = _current_status(db, partner.id)
            if ps:
                partner_status = PartnerStatusOut(
                    status_type=ps.status_type, created_at=ps.created_at
                )

    return StatusesCurrentOut(
        mine=MyStatusOut(status_type=mine.status_type, created_at=mine.created_at)
        if mine
        else None,
        partner=partner_status,
    )
