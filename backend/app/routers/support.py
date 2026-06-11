from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import SupportMessage, User
from ..schemas import SupportIn
from ..services.couples import get_active_couple, get_partner
from ..services.notify import send_telegram_message

router = APIRouter(tags=["support"])

TEMPLATES = {
    "pause": [
        "Мне нужна пауза. Это не отказ от тебя. Я просто хочу, чтобы между нами было спокойно.",
        "Я хочу быть рядом, но сейчас мне нужно немного времени, чтобы не действовать на импульсе.",
        "Давай остановимся на 20 минут. Я не отдаляюсь, я выбираю спокойствие.",
    ],
    "request": [
        "Мне сейчас тяжело, но я справляюсь. Можешь просто написать что-то тёплое?",
        "У меня сильный импульс. Я не хочу давить, поэтому беру паузу.",
        "Мне нужна поддержка без подробностей.",
    ],
    "reply": [
        "Я рядом.",
        "Спасибо, что сказал/сказала спокойно.",
        "Возьми паузу, я не злюсь.",
        "Ты справишься.",
        "Давай без давления.",
    ],
}


@router.post("/support-message")
async def send_support(
    body: SupportIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Сохранить безопасное сообщение и мягко доставить его партнёру в Telegram."""
    couple = get_active_couple(db, user.id)
    if couple is None:
        raise HTTPException(status_code=404, detail="Пары пока нет")
    partner = get_partner(db, couple, user.id)
    if partner is None:
        raise HTTPException(status_code=404, detail="Партнёр не найден")

    db.add(
        SupportMessage(
            couple_id=couple.id,
            from_user_id=user.id,
            to_user_id=partner.id,
            message_type=body.message_type,
            text=body.text,
        )
    )
    db.commit()

    await send_telegram_message(partner.telegram_id, f"🤍 {user.first_name}: {body.text}")
    return {"ok": True}


@router.get("/support-message/templates")
def get_templates():
    return TEMPLATES
