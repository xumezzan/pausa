from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..core.config import settings
from ..deps import get_current_user, get_db
from ..models import Couple, User
from ..schemas import CoupleOut, InviteOut, JoinIn, PartnerPublic
from ..services.couples import generate_invite_code, get_active_couple, get_partner
from ..services.notify import send_telegram_message

router = APIRouter(prefix="/couples", tags=["couples"])


@router.post("/invite", response_model=InviteOut)
def create_invite(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Создать приглашение. Если уже есть pending-приглашение — вернуть его же."""
    if get_active_couple(db, user.id):
        raise HTTPException(status_code=409, detail="У тебя уже есть пара")

    pending = (
        db.query(Couple)
        .filter(Couple.user_a_id == user.id, Couple.status == "pending")
        .first()
    )
    if pending is None:
        pending = Couple(user_a_id=user.id, invite_code=generate_invite_code())
        db.add(pending)
        db.commit()
        db.refresh(pending)

    link = f"https://t.me/{settings.BOT_USERNAME}?start=invite_{pending.invite_code}"
    return InviteOut(invite_code=pending.invite_code, link=link)


@router.post("/join", response_model=CoupleOut)
async def join_couple(
    body: JoinIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    couple = (
        db.query(Couple)
        .filter(Couple.invite_code == body.invite_code.upper(), Couple.status == "pending")
        .first()
    )
    if couple is None:
        raise HTTPException(status_code=404, detail="Приглашение не найдено")
    if couple.user_a_id == user.id:
        raise HTTPException(status_code=400, detail="Нельзя соединиться с самим собой")
    if get_active_couple(db, user.id):
        raise HTTPException(status_code=409, detail="У тебя уже есть пара")

    couple.user_b_id = user.id
    couple.status = "active"
    db.commit()

    inviter = db.get(User, couple.user_a_id)
    if inviter:
        await send_telegram_message(
            inviter.telegram_id,
            f"🤍 {user.first_name} принял(а) приглашение. Теперь вы пара в Pausa.",
        )

    return CoupleOut(
        id=couple.id,
        status=couple.status,
        partner=PartnerPublic(first_name=inviter.first_name, username=inviter.username)
        if inviter
        else None,
    )


@router.get("/current", response_model=CoupleOut)
def get_current_couple(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    couple = get_active_couple(db, user.id)
    if couple is None:
        raise HTTPException(status_code=404, detail="Пары пока нет")
    partner = get_partner(db, couple, user.id)
    return CoupleOut(
        id=couple.id,
        status=couple.status,
        partner=PartnerPublic(first_name=partner.first_name, username=partner.username)
        if partner
        else None,
    )


@router.delete("/current")
def leave_couple(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Отключить пару. Любой из двоих может сделать это в одностороннем порядке."""
    couple = get_active_couple(db, user.id)
    if couple is None:
        raise HTTPException(status_code=404, detail="Пары пока нет")
    couple.status = "disabled"
    db.commit()
    return {"ok": True}
