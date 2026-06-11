"""Telegram-бот Pausa Couple (aiogram 3).

Запуск:  python -m bot.main  (из папки backend, long polling)

Бот:
- приветствует и даёт кнопку открытия Mini App;
- создаёт invite-ссылку для партнёра (/invite);
- соединяет пару по deep-link /start invite_XXXXXX;
- отправляет мягкое сообщение о паузе (/pause);
- даёт быстрые ответы поддержки (/support).
"""

import asyncio
import logging

from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command, CommandObject, CommandStart
from aiogram.types import (
    CallbackQuery,
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    Message,
    WebAppInfo,
)

from app.core.config import settings
from app.db import Base, SessionLocal, engine
from app.models import Couple, User
from app.services.couples import generate_invite_code, get_active_couple, get_partner

from . import texts

logging.basicConfig(level=logging.INFO)

dp = Dispatcher()


# ---------- Вспомогательные ----------

def upsert_user(message: Message) -> User:
    """Регистрируем пользователя при любом обращении к боту."""
    tg = message.from_user
    assert tg is not None
    with SessionLocal() as db:
        user = db.query(User).filter(User.telegram_id == tg.id).first()
        if user is None:
            user = User(telegram_id=tg.id, username=tg.username, first_name=tg.first_name or "")
            db.add(user)
        else:
            user.username = tg.username
            user.first_name = tg.first_name or user.first_name
        db.commit()
        db.refresh(user)
        return user


def main_keyboard() -> InlineKeyboardMarkup:
    open_button = (
        # Кнопка WebApp работает только с https; локально используйте туннель.
        InlineKeyboardButton(
            text=texts.OPEN_BUTTON, web_app=WebAppInfo(url=settings.WEBAPP_URL)
        )
        if settings.WEBAPP_URL.startswith("https://")
        else InlineKeyboardButton(text=texts.OPEN_BUTTON, url=settings.WEBAPP_URL)
    )
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [open_button],
            [InlineKeyboardButton(text=texts.INVITE_BUTTON, callback_data="invite")],
        ]
    )


async def create_invite_link(user: User) -> str:
    with SessionLocal() as db:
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
        return f"https://t.me/{settings.BOT_USERNAME}?start=invite_{pending.invite_code}"


# ---------- Команды ----------

@dp.message(CommandStart(deep_link=True))
async def start_with_invite(message: Message, command: CommandObject, bot: Bot):
    """Партнёр пришёл по invite-ссылке — соединяем пару."""
    user = upsert_user(message)
    payload = command.args or ""

    if not payload.startswith("invite_"):
        await message.answer(texts.WELCOME, reply_markup=main_keyboard())
        return

    code = payload.removeprefix("invite_").upper()
    with SessionLocal() as db:
        couple = (
            db.query(Couple)
            .filter(Couple.invite_code == code, Couple.status == "pending")
            .first()
        )
        if couple is None or couple.user_a_id == user.id or get_active_couple(db, user.id):
            await message.answer(texts.INVITE_NOT_FOUND)
            return
        couple.user_b_id = user.id
        couple.status = "active"
        db.commit()
        inviter = db.get(User, couple.user_a_id)

    await message.answer(texts.JOINED_NEW.format(name=user.first_name), reply_markup=main_keyboard())
    if inviter:
        await bot.send_message(inviter.telegram_id, texts.JOINED_INVITER.format(name=user.first_name))


@dp.message(CommandStart())
async def start(message: Message):
    upsert_user(message)
    await message.answer(texts.WELCOME, reply_markup=main_keyboard())


@dp.message(Command("open"))
async def open_app(message: Message):
    upsert_user(message)
    await message.answer("Открой Pausa:", reply_markup=main_keyboard())


@dp.message(Command("invite"))
async def invite(message: Message):
    user = upsert_user(message)
    link = await create_invite_link(user)
    await message.answer(texts.INVITE_MESSAGE.format(link=link))


@dp.callback_query(F.data == "invite")
async def invite_callback(callback: CallbackQuery):
    if callback.message is None or callback.from_user is None:
        return
    with SessionLocal() as db:
        user = db.query(User).filter(User.telegram_id == callback.from_user.id).first()
    if user is None:
        await callback.answer("Сначала нажми /start")
        return
    link = await create_invite_link(user)
    await callback.message.answer(texts.INVITE_MESSAGE.format(link=link))
    await callback.answer()


@dp.message(Command("pause"))
async def pause(message: Message, bot: Bot):
    """Мягко сообщить партнёру о паузе прямо из чата."""
    user = upsert_user(message)
    with SessionLocal() as db:
        couple = get_active_couple(db, user.id)
        partner = get_partner(db, couple, user.id) if couple else None
    if partner is None:
        await message.answer(texts.NO_COUPLE)
        return
    await bot.send_message(partner.telegram_id, texts.PAUSE_TEXT.format(name=user.first_name))
    await message.answer(texts.PAUSE_SENT)


@dp.message(Command("support"))
async def support(message: Message):
    upsert_user(message)
    keyboard = InlineKeyboardMarkup(
        inline_keyboard=[
            [InlineKeyboardButton(text=t, callback_data=f"sup:{i}")]
            for i, t in enumerate(texts.SUPPORT_REPLIES)
        ]
    )
    await message.answer(texts.SUPPORT_PROMPT, reply_markup=keyboard)


@dp.callback_query(F.data.startswith("sup:"))
async def support_callback(callback: CallbackQuery, bot: Bot):
    if callback.data is None or callback.from_user is None:
        return
    idx = int(callback.data.removeprefix("sup:"))
    text = texts.SUPPORT_REPLIES[idx]

    with SessionLocal() as db:
        user = db.query(User).filter(User.telegram_id == callback.from_user.id).first()
        couple = get_active_couple(db, user.id) if user else None
        partner = get_partner(db, couple, user.id) if (couple and user) else None

    if partner is None:
        await callback.answer(texts.NO_COUPLE, show_alert=True)
        return
    await bot.send_message(partner.telegram_id, f"🤍 {user.first_name}: {text}")
    await callback.answer(texts.SUPPORT_SENT)


async def main():
    if not settings.BOT_TOKEN:
        raise SystemExit("BOT_TOKEN не задан. Скопируй .env.example в .env и заполни токен.")
    Base.metadata.create_all(bind=engine)
    bot = Bot(token=settings.BOT_TOKEN)
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
