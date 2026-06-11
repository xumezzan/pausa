from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..core.config import settings
from ..core.security import create_access_token
from ..core.telegram_auth import extract_user, verify_init_data
from ..deps import get_db
from ..models import User
from ..schemas import AuthOut, TelegramAuthIn, UserOut

router = APIRouter(tags=["auth"])


@router.post("/auth/telegram", response_model=AuthOut)
def auth_telegram(body: TelegramAuthIn, db: Session = Depends(get_db)):
    """Обмен Telegram initData на JWT. Создаёт пользователя при первом входе."""
    tg_user: dict | None = None

    if body.init_data:
        parsed = verify_init_data(body.init_data, settings.BOT_TOKEN)
        if parsed:
            tg_user = extract_user(parsed)

    # DEV_MODE: вход без Telegram для локальной разработки в браузере.
    if tg_user is None:
        if not settings.DEV_MODE:
            raise HTTPException(status_code=401, detail="initData не прошёл проверку")
        tg_user = {"id": 1, "first_name": "Dev", "username": "dev"}

    user = db.query(User).filter(User.telegram_id == tg_user["id"]).first()
    if user is None:
        user = User(
            telegram_id=tg_user["id"],
            username=tg_user.get("username"),
            first_name=tg_user.get("first_name", ""),
        )
        db.add(user)
    else:
        # Обновляем только username: имя пользователь задаёт сам в онбординге,
        # оно не должно перетираться именем из Telegram при каждом входе.
        user.username = tg_user.get("username")
    db.commit()
    db.refresh(user)

    return AuthOut(token=create_access_token(user.id), user=UserOut.model_validate(user))
