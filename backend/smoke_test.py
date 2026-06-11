"""Smoke-тест API: проходит основной сценарий MVP на тестовом клиенте.

Запуск: .venv/bin/python smoke_test.py (из папки backend)
"""

import os

# Чистый старт: убираем БД от прошлого (возможно, упавшего) запуска.
if os.path.exists("smoke_test.db"):
    os.remove("smoke_test.db")

os.environ["DATABASE_URL"] = "sqlite:///./smoke_test.db"
os.environ["DEV_MODE"] = "true"
os.environ["BOT_TOKEN"] = ""

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def check(name: str, ok: bool, detail: str = ""):
    print(f"{'✅' if ok else '❌'} {name}{(' — ' + detail) if detail else ''}")
    assert ok, name


# Контекст-менеджер запускает startup-событие (create_all).
with TestClient(app) as client:
    # Auth (DEV_MODE — без настоящего initData)
    r = client.post("/auth/telegram", json={"init_data": ""})
    check("auth", r.status_code == 200, str(r.status_code))
    token = r.json()["token"]
    auth = {"Authorization": f"Bearer {token}"}

    r = client.get("/me", headers=auth)
    check("me", r.status_code == 200 and r.json()["first_name"] == "Dev")

    # Статус
    r = client.post("/statuses", json={"status_type": "yellow"}, headers=auth)
    check("set status", r.status_code == 200)
    r = client.get("/statuses/current", headers=auth)
    check("get statuses", r.json()["mine"]["status_type"] == "yellow")

    # Приглашение
    r = client.post("/couples/invite", headers=auth)
    check("invite", r.status_code == 200 and "invite_code" in r.json())

    # SOS
    r = client.post("/sos/start", json={"mode": "sos"}, headers=auth)
    check("sos start", r.status_code == 200)
    sos_id = r.json()["id"]
    r = client.patch(
        f"/sos/{sos_id}/complete",
        json={"result": "Пойти гулять", "trigger": "стресс"},
        headers=auth,
    )
    check("sos complete", r.status_code == 200 and r.json()["completed"] is True)

    # Check-in и прогресс
    r = client.post("/checkins", json={"feeling": "calm"}, headers=auth)
    check("checkin", r.status_code == 200)
    r = client.get("/progress/week", headers=auth)
    week = r.json()
    check("progress", week["pauses"] >= 1 and week["top_trigger"] == "стресс", str(week))

    # Шаблоны поддержки
    r = client.get("/support-message/templates")
    check("templates", r.status_code == 200 and "pause" in r.json())

print("\nВсе проверки прошли.")
os.remove("smoke_test.db")
