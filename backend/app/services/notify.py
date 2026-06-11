"""Мягкие уведомления партнёру через Telegram Bot API.

Отправка всегда fail-safe: если Telegram недоступен или токен не задан,
API продолжает работать — уведомление просто не уйдёт.
"""

import logging

import httpx

from ..core.config import settings

logger = logging.getLogger(__name__)


async def send_telegram_message(chat_id: int, text: str) -> bool:
    if not settings.BOT_TOKEN:
        logger.info("BOT_TOKEN не задан, пропускаю уведомление: %s", text)
        return False
    url = f"https://api.telegram.org/bot{settings.BOT_TOKEN}/sendMessage"
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.post(url, json={"chat_id": chat_id, "text": text})
            return resp.status_code == 200
    except httpx.HTTPError:
        logger.warning("Не удалось отправить уведомление в Telegram")
        return False
