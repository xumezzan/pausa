# Деплой Pausa

Mini App в Telegram работает только по **HTTPS с доменом** — это главное
требование. Дальше два пути.

---

## Вариант A: один VPS + Docker (рекомендую)

Всё приложение — фронтенд, API, бот, PostgreSQL, авто-HTTPS — поднимается
одной командой. Подходит любой VPS от ~250 ₽/мес: Timeweb Cloud, Beget,
Selectel, Hetzner (1 CPU / 1 ГБ RAM достаточно).

### Шаг 1. Подготовка

1. Купи VPS (Ubuntu 22.04+) и домен (или поддомен).
2. Направь A-запись домена на IP сервера, например `pausa.example.com → 1.2.3.4`.
3. Установи Docker на сервер:
   ```bash
   curl -fsSL https://get.docker.com | sh
   ```

### Шаг 2. Код на сервер

```bash
git clone <твой-репозиторий> && cd pausa/solo
# или без git: scp -r solo/ user@server:~/pausa
```

### Шаг 3. Конфигурация

```bash
cp .env.deploy.example .env
nano .env
```

Заполни: `DOMAIN`, `BOT_TOKEN` (от @BotFather), `BOT_USERNAME`,
`JWT_SECRET` (`openssl rand -hex 32`), `POSTGRES_PASSWORD` (`openssl rand -hex 16`).

### Шаг 4. Запуск

```bash
docker compose up -d --build
```

Что поднимается:
- **web** — Caddy: статика фронтенда + сам получает Let's Encrypt сертификат
  и проксирует `/api/*` на backend (фронт и API на одном домене — без CORS);
- **api** — FastAPI (`DEV_MODE=false`: вход только по подписанному initData);
- **bot** — aiogram long polling + вечерние напоминания;
- **db** — PostgreSQL 16 с volume (данные переживают перезапуски).

Проверка: `https://pausa.example.com` открывается, `https://pausa.example.com/api/health`
отвечает `{"status":"ok"}`, `docker compose logs bot` без ошибок.

### Шаг 5. Подключение к Telegram

В [@BotFather](https://t.me/BotFather):
1. `/mybots` → твой бот → **Bot Settings → Menu Button** → URL: `https://pausa.example.com`;
2. (опционально) `/newapp` — полноценное Mini App с короткой ссылкой `t.me/PausaBot/app`.

Готово: `/start` в боте → кнопка «🌊 Открыть Pausa».

### Обновление

Если на сервере клон репозитория (https://github.com/xumezzan/pausa):

```bash
cd /srv/pausa && git pull && cd solo && docker compose up -d --build
```

Либо без git — rsync локальной папки `solo/` на сервер и тот же `up -d --build`.

---

## Вариант B: бесплатный/почти бесплатный PaaS

Если не хочется VPS:

| Часть | Куда | Примечание |
|---|---|---|
| Frontend | **Vercel** / **Cloudflare Pages** / **Netlify** | `npm run build`, папка `dist`, HTTPS из коробки. В переменные сборки: `VITE_API_URL=https://<api-домен>` |
| API + Bot | **Railway** / **Render** / **Fly.io** | Dockerfile уже готов (`solo/backend/Dockerfile`). Бот — отдельный сервис с командой `python -m bot.main` |
| PostgreSQL | Тот же Railway/Render/Neon.tech | `DATABASE_URL` в переменные API и бота |

Не забудь на API выставить: `DEV_MODE=false`, `WEBAPP_URL=https://<фронт-домен>`,
`CORS_ORIGINS=https://<фронт-домен>` (тут фронт и API на разных доменах — CORS нужен).

Минусы: оплата зарубежных PaaS картой РФ может не пройти; free-тарифы
«засыпают» (бот на long polling на засыпающем инстансе будет терять сообщения).

---

## Чеклист безопасности перед продом

- [ ] `DEV_MODE=false` — без этого кто угодно получит токен без Telegram;
- [ ] `JWT_SECRET` — случайный, ≥32 символов, не из примера;
- [ ] `POSTGRES_PASSWORD` — случайный; порт 5432 наружу не открыт (в compose не проброшен — ок);
- [ ] HTTPS работает (Caddy делает сам; проверь, что 80/443 открыты в файрволе);
- [ ] бэкапы БД: `docker compose exec db pg_dump -U pausa pausa > backup.sql` (можно в cron).

## Частые вопросы

**Нужен ли webhook для бота?** Нет, long polling работает из коробки и не
требует входящих портов. Webhook имеет смысл при больших нагрузках.

**Можно без домена, по IP?** Нет: Telegram требует HTTPS, а Let's Encrypt не
выдаёт сертификаты на голый IP. Поддомена на бесплатном DNS достаточно.

**А couple-версия?** Деплоится точно так же — скопируй эти же 4 файла
(Dockerfile×2, Caddyfile, docker-compose) в корень couple-проекта и поменяй
пути контекстов.

**Миграции?** Сейчас таблицы создаются на старте (`create_all`). Когда схема
начнёт меняться на проде — переходи на Alembic: `docker compose exec api
alembic upgrade head` после деплоя.
