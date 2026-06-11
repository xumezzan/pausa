from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import SosSession, UrgeSession, User
from ..schemas import SosCompleteIn, SosOut, SosStartIn
from ..services.couples import get_active_couple, get_partner
from ..services.notify import send_telegram_message

router = APIRouter(prefix="/sos", tags=["sos"])


@router.post("/start", response_model=SosOut)
async def start_sos(
    body: SosStartIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    couple = get_active_couple(db, user.id)
    session = SosSession(
        couple_id=couple.id if couple else None,
        initiated_by=user.id,
        mode=body.mode,
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    # «Нас обоих тянет» — партнёру уходит мягкий запрос свериться.
    if body.mode == "both_drawn" and couple:
        partner = get_partner(db, couple, user.id)
        if partner:
            await send_telegram_message(
                partner.telegram_id,
                f"🤍 {user.first_name} предлагает свериться: «Нас обоих тянет». "
                "Открой Pausa и подтверди своё состояние. Без давления.",
            )
    return session


@router.patch("/{sos_id}/complete", response_model=SosOut)
def complete_sos(
    sos_id: int,
    body: SosCompleteIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = db.get(SosSession, sos_id)
    if session is None or session.initiated_by != user.id:
        raise HTTPException(status_code=404, detail="Сессия не найдена")

    created = session.created_at
    if created.tzinfo is None:
        created = created.replace(tzinfo=timezone.utc)
    session.duration_seconds = int((datetime.now(timezone.utc) - created).total_seconds())
    session.completed = True
    session.result = body.result

    # Параллельно фиксируем паттерн «что было под желанием» для прогресса.
    db.add(
        UrgeSession(
            user_id=user.id,
            couple_id=session.couple_id,
            trigger=body.trigger,
            wanted_action=body.result,
            mode=session.mode,
            completed=True,
        )
    )
    db.commit()
    db.refresh(session)
    return session


@router.get("/history", response_model=list[SosOut])
def sos_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(SosSession)
        .filter(SosSession.initiated_by == user.id)
        .order_by(SosSession.id.desc())
        .limit(50)
        .all()
    )
