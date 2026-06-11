"""Telegram-бот Pausa (aiogram 3).

Запуск:  python -m bot.main  (из папки solo/backend, long polling)

Принципы:
- бот общается ТОЛЬКО с самим пользователем;
- никакой парной логики, никаких сообщений другим людям;
- вечернее напоминание — личное и отключается в настройках.
"""

import asyncio
import logging
from collections import Counter
from datetime import datetime, timedelta, timezone

from aiogram import Bot, Dispatcher
from aiogram.filters import Command, CommandStart
from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup, Message, WebAppInfo

from app.core.config import settings
from app.db import Base, SessionLocal, engine
from app.models import UrgeSession, User, UserSettings

logging.basicConfig(level=logging.INFO)

dp = Dispatcher()

WELCOME = (
    "Привет. Pausa помогает пережить сильный импульс и переключиться. "
    "Когда накроет — просто нажми кнопку."
)
PAUSE_TEXT = "Сейчас не нужно бороться. Просто открой Pausa и пройди 5 минут."
REMINDER_TEXT = (
    "🌙 Вечер — частое время волны. Если накроет, помни: "
    "не нужно спорить с желанием. Просто открой Pausa и нажми паузу."
)


def upsert_user(message: Message) -> User:
    tg = message.from_user
    assert tg is not None
    with SessionLocal() as db:
        user = db.query(User).filter(User.telegram_id == tg.id).first()
        if user is None:
            user = User(telegram_id=tg.id, username=tg.username, first_name=tg.first_name or "")
            db.add(user)
        else:
            # Имя не перетираем: пользователь мог задать своё в онбординге приложения.
            user.username = tg.username
        db.commit()
        db.refresh(user)
        return user


def open_keyboard() -> InlineKeyboardMarkup:
    button = (
        # Кнопка WebApp работает только с https; локально используйте туннель.
        InlineKeyboardButton(text="🌊 Открыть Pausa", web_app=WebAppInfo(url=settings.WEBAPP_URL))
        if settings.WEBAPP_URL.startswith("https://")
        else InlineKeyboardButton(text="🌊 Открыть Pausa", url=settings.WEBAPP_URL)
    )
    return InlineKeyboardMarkup(inline_keyboard=[[button]])


@dp.message(CommandStart())
async def start(message: Message):
    upsert_user(message)
    await message.answer(WELCOME, reply_markup=open_keyboard())


@dp.message(Command("open"))
async def open_app(message: Message):
    upsert_user(message)
    await message.answer("Открой Pausa:", reply_markup=open_keyboard())


@dp.message(Command("pause"))
async def pause(message: Message):
    upsert_user(message)
    await message.answer(PAUSE_TEXT, reply_markup=open_keyboard())


@dp.message(Command("progress"))
async def progress(message: Message):
    user = upsert_user(message)
    since = datetime.now(timezone.utc) - timedelta(days=7)
    with SessionLocal() as db:
        urges = (
            db.query(UrgeSession)
            .filter(
                UrgeSession.user_id == user.id,
                UrgeSession.completed.is_(True),
                UrgeSession.created_at >= since,
            )
            .all()
        )
    if not urges:
        await message.answer(
            "За неделю пауз пока не было. Это не плохо и не хорошо — просто факт. "
            "Когда накроет, Pausa рядом."
        )
        return

    eased = sum(1 for u in urges if u.result in ("easier", "bit"))
    helped = Counter(
        u.selected_distraction
        for u in urges
        if u.selected_distraction and u.result in ("easier", "bit")
    )
    best = helped.most_common(1)[0][0] if helped else None
    chose = "выбрала" if user.gender == "f" else "выбрал"
    text = f"За неделю ты {len(urges)} раз {chose} паузу.\n{eased} раз желание стало слабее."
    if best:
        text += f"\nЛучше всего тебе помогает: {best}."
    await message.answer(text)


async def evening_reminders(bot: Bot):
    """Раз в день в REMINDER_HOUR шлёт личное напоминание тем, кто включил его."""
    sent_on: str | None = None
    while True:
        now = datetime.now()
        today = now.strftime("%Y-%m-%d")
        if now.hour == settings.REMINDER_HOUR and sent_on != today:
            with SessionLocal() as db:
                rows = (
                    db.query(User, UserSettings)
                    .join(UserSettings, UserSettings.user_id == User.id)
                    .filter(UserSettings.evening_reminder_enabled.is_(True))
                    .all()
                )
            for user, _ in rows:
                try:
                    await bot.send_message(user.telegram_id, REMINDER_TEXT)
                except Exception:  # пользователь мог заблокировать бота
                    logging.info("Не удалось отправить напоминание %s", user.telegram_id)
            sent_on = today
        await asyncio.sleep(60)


async def main():
    if not settings.BOT_TOKEN:
        raise SystemExit("BOT_TOKEN не задан. Скопируй .env.example в .env и заполни токен.")
    Base.metadata.create_all(bind=engine)
    bot = Bot(token=settings.BOT_TOKEN)
    asyncio.create_task(evening_reminders(bot))
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
