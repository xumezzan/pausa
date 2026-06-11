# Pausa — монорепозиторий

Два независимых Telegram Mini App про осознанные паузы:

| Проект | Папка | Статус |
|---|---|---|
| **Pausa** — личное приложение: пережить пик желания и переключиться | [solo/](solo/) | 🟢 в проде — [@pausastopbot](https://t.me/pausastopbot) |
| **Pausa Couple** — версия для пары: статусы, общая пауза, границы | [frontend/](frontend/) + [backend/](backend/) | MVP, описание ниже |

Pausa (solo): [README](solo/README.md) · [методология](solo/METHODOLOGY.md) · [деплой](solo/DEPLOY.md)

---

# Pausa Couple 🤍

Telegram Mini App для пары: помогает не действовать на автопилоте при сильном
желании, уважать границы и выбирать близость спокойно.

> Pausa не запрещает близость. Pausa помогает выбирать её спокойно,
> с уважением и без давления.

## Архитектура

```
pausa/
├── frontend/                  React + TS + Vite + Tailwind v4 + Framer Motion
│   ├── index.html             Telegram WebApp SDK + шрифт Manrope
│   └── src/
│       ├── content/texts.ts   Все тексты интерфейса (тон: тепло, без стыда)
│       ├── lib/
│       │   ├── telegram.ts    Обёртка Telegram WebApp SDK (haptics, share, initData)
│       │   ├── api.ts         API-клиент; без VITE_API_URL — demo-режим на моках
│       │   ├── combinations.ts Матрица «Нас обоих тянет» + риск автопилота
│       │   └── types.ts
│       ├── store/store.ts     zustand + persist (localStorage)
│       ├── components/        StatusCard, CoupleStatusPanel, BigActionButton,
│       │                      BreathingAnimation, PartnerInviteCard, BoundariesList,
│       │                      SupportMessageCard, ProgressStats, CheckInModal,
│       │                      SoftNotification, BottomNavigation
│       └── screens/           Onboarding, Today, PausaHub, StatusPicker, BothDrawn,
│                              SOSFlow, NeedPause, Support, CalmIntimacy, Boundaries,
│                              Distract, Progress, Couple, Settings, Invite
└── backend/                   FastAPI + SQLAlchemy 2 + Alembic + aiogram 3
    ├── app/
    │   ├── core/              config, JWT, проверка Telegram initData (HMAC)
    │   ├── models.py          users, couples, statuses, urge_sessions, sos_sessions,
    │   │                      boundaries, support_messages, checkins
    │   ├── schemas.py         Pydantic-схемы (партнёру — только безопасные поля)
    │   ├── routers/           auth, users, couples, statuses, sos, boundaries,
    │   │                      support, progress, checkins
    │   └── services/          couples (пара/код), notify (мягкие уведомления)
    ├── bot/                   aiogram: /start, /open, /invite, /pause, /support,
    │                          deep-link приглашения, быстрые ответы поддержки
    ├── alembic/               миграции (для MVP таблицы создаются на старте)
    └── smoke_test.py          сквозной тест основного сценария
```

## Приватность (встроено в API)

- Партнёр видит **только** `status_type` + время — `note` и `intensity` не
  отдаются никогда (`GET /statuses/current`).
- Check-in'ы видны только автору.
- Сообщения поддержки — короткие шаблоны (лимит 300 символов), интимные
  подробности не хранятся.
- `DELETE /couples/current` — любой из двоих отключает пару в одностороннем
  порядке; «Удалить историю» очищает статистику.

## Палитра

| Роль | Цвет |
|---|---|
| Фон | `#FAF6F0` тёплый кремовый |
| Карточки | `#FFFFFF` |
| Акцент | `#D9806C` мягкая терракота |
| Текст | `#3D3733` |
| 🟢 зелёный | `#76A284` / фон `#E8F1EA` |
| 🟡 жёлтый | `#DFAE5E` / фон `#FAF0DC` |
| 🔴 красный | `#D67B6E` / фон `#F9E6E2` |
| 🔵 синий | `#7C9EBF` / фон `#E7EEF5` |
| ⚫ серый | `#9D968C` / фон `#EFECE7` |

## Запуск локально

### 1. Frontend (можно смотреть без бэкенда)

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

Без `VITE_API_URL` приложение работает в **demo-режиме**: моковый партнёр
«Миша», состояние сохраняется в localStorage. Чтобы подключить бэкенд:
`cp .env.example .env` и перезапустить dev-сервер.

### 2. Backend

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env           # вписать BOT_TOKEN от @BotFather
.venv/bin/uvicorn app.main:app --reload   # http://localhost:8000, docs: /docs
```

По умолчанию используется SQLite (`pausa.db`) — ничего ставить не нужно.
Для PostgreSQL поменяй `DATABASE_URL` в `.env`:
`postgresql+psycopg2://pausa:pausa@localhost:5432/pausa`.

Проверка: `.venv/bin/python smoke_test.py`

Миграции (когда схема начнёт меняться):
```bash
.venv/bin/alembic revision --autogenerate -m "init"
.venv/bin/alembic upgrade head
```

### 3. Bot

```bash
cd backend
.venv/bin/python -m bot.main   # long polling
```

### 4. Подключение Mini App к Telegram

1. Создай бота у [@BotFather](https://t.me/BotFather), возьми токен → `backend/.env`.
2. Кнопка WebApp требует **https**. Локально подними туннель:
   `cloudflared tunnel --url http://localhost:5173` (или ngrok).
3. Полученный https-URL впиши в `WEBAPP_URL` в `backend/.env` и в
   BotFather → Bot Settings → Menu Button (или `/newapp`).
4. В `frontend/.env` укажи `VITE_API_URL` (бэкенду тоже нужен https-туннель
   для запросов из Telegram — второй туннель на порт 8000, добавь его в `CORS_ORIGINS`).
5. `DEV_MODE=false` в проде — тогда вход только по подписанному initData.

## Поток данных

1. Mini App открывается → `POST /auth/telegram` с `initData` → проверка HMAC →
   JWT.
2. Пользователь выбирает статус → партнёр видит только безопасный тип.
3. «Нас обоих тянет» → `POST /sos/start (mode=both_drawn)` → партнёру мягкое
   уведомление через бота → оба подтверждают состояние → матрица комбинаций
   предлагает спокойные действия.
4. SOS 5 минут: стоп-текст → дыхание 4-2-6 ×3 → «что под желанием?» →
   выбор действия → похвала → check-in.
5. «Мне нужна пауза» / «Хочу поддержки» → шаблонное сообщение партнёру в
   Telegram, статистика паузы — в «Прогресс».

## Что дальше (за рамками MVP)

- Реал-тайм статус партнёра (WebSocket / поллинг вместо demo-таймера).
- AI-наставник (системный промпт в ТЗ; эндпоинт `/mentor` + Claude API).
- Напоминания «проверить состояние через 30 минут» (APScheduler + бот).
- Парная синхронизация SOS-сессии (оба проходят дыхание одновременно).
