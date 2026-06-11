# Pausa 🌊

Личное Telegram Mini App: когда накрывает сильное желание — нажми паузу,
пройди 5 минут и переключись.

> Желание — это волна. Не нужно спорить с ней. Нужно переждать и переключиться.

**Полностью приватное.** Никаких партнёров, парных статусов, переписки или
уведомлений другим людям. Бот пишет только самому пользователю.

Научно-поведенческая основа (urge surfing, delay-distract-decide, CBT, ACT,
MBRP, habit loop, стимул-контроль, поведенческая активация) и правила контента —
в [METHODOLOGY.md](METHODOLOGY.md).

## Архитектура

```
solo/
├── frontend/                  React + TS + Vite + Tailwind v4 + Framer Motion
│   └── src/
│       ├── content/texts.ts   Все тексты (тон: пауза, волна, контроль — без стыда)
│       ├── lib/               telegram.ts (SDK + haptics), api.ts (demo-режим без бэкенда)
│       ├── store/store.ts     zustand + persist: настройки, прогресс, серия дней
│       ├── components/        BottomNavigation, BreathingTimer, BigActionButton,
│       │                      SoftNotification, Page, ScreenHeader
│       ├── games/             TapColor, MemoryFlash, FindOdd, QuickMath, CalmTap
│       └── screens/           Home, SOSIntro, SOSRun, DistractMe, GamesHub,
│                              GameScreen, Breathing, Timer, Tasks, Motivation,
│                              Progress, Settings
└── backend/                   FastAPI + SQLAlchemy 2 + Alembic + aiogram 3
    ├── app/
    │   ├── core/              config, JWT, HMAC-проверка Telegram initData
    │   ├── models.py          users, urge_sessions, distraction_sessions,
    │   │                      progress_stats, settings
    │   └── routers/           auth, users, urge, distractions, progress, settings
    ├── bot/main.py            /start /open /pause /progress + вечернее напоминание
    └── smoke_test.py          сквозной тест MVP-сценария
```

## Сценарий «Меня накрыло»

1. Большая кнопка на главном экране → сила желания (1–10) → причина (11 триггеров).
2. Отвлечение: случайное («Удиви меня», учитывает любимое из настроек) или
   выбранное — дыхание 4-2-6 ×5 / физическое действие / мини-игра / мотивация.
3. «Ты прошёл паузу. Это уже победа.» → «Желание стало слабее?» →
   три мягких ответа, при «нет» — второй круг без морали.
4. Всё записывается в прогресс: паузы, снижение волны, триггеры, лучшее
   отвлечение, серия дней, минуты.

## Палитра

| Роль | Цвет |
|---|---|
| Фон | `#F8F6F1` молочный |
| Карточки | `#FFFFFF` + мягкая тень |
| Акцент | `#8D82C4` лаванда (тема «синяя»: `#7C9EBF`) |
| Успех | `#7BA98B` |
| Предупреждение | `#DFAE5E` |
| Импульс | `#D67B6E` мягкий, без агрессии |

## Запуск локально

### Frontend (работает без бэкенда)

```bash
cd solo/frontend
npm install
npm run dev          # http://localhost:5173 (или следующий свободный порт)
```

Без `VITE_API_URL` — demo-режим: всё хранится в localStorage устройства.
Подключить бэкенд: `cp .env.example .env` и перезапустить.

### Backend

```bash
cd solo/backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env           # вписать BOT_TOKEN
.venv/bin/uvicorn app.main:app --reload --port 8000   # docs: /docs
```

SQLite по умолчанию; PostgreSQL — строкой `DATABASE_URL` в `.env`.
Проверка: `.venv/bin/python smoke_test.py`.
Миграции: `alembic revision --autogenerate -m "init" && alembic upgrade head`.

### Bot

```bash
cd solo/backend
.venv/bin/python -m bot.main
```

Вечернее напоминание уходит в `REMINDER_HOUR` (21:00 по умолчанию) только тем,
кто включил его в настройках приложения.

## Деплой

Продакшен-развёртывание одной командой (`docker compose up -d --build`):
VPS + домен + Docker, авто-HTTPS через Caddy — см. [DEPLOY.md](DEPLOY.md).

### Подключение к Telegram

1. Токен у @BotFather → `solo/backend/.env`.
2. https-туннель на фронтенд: `cloudflared tunnel --url http://localhost:5173`.
3. URL туннеля → `WEBAPP_URL` в `.env` и в BotFather (Menu Button / `/newapp`).
4. В проде `DEV_MODE=false` — вход только по подписанному initData.

## AI-наставник

Переключатель в настройках уже есть; сам наставник — следующий шаг
(эндпоинт `/mentor` + Claude API, системный промпт из ТЗ). Принципы зашиты:
не обсуждать детали, не стыдить, одно действие на 1–5 минут, хвалить за попытку.
