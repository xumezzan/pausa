"""Smoke-тест API Pausa (solo): основной сценарий MVP.

Запуск: .venv/bin/python smoke_test.py (из папки solo/backend)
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


with TestClient(app) as client:
    # Auth (DEV_MODE — без настоящего initData)
    r = client.post("/auth/telegram", json={"init_data": ""})
    check("auth", r.status_code == 200, str(r.status_code))
    auth = {"Authorization": f"Bearer {r.json()['token']}"}

    r = client.get("/me", headers=auth)
    check("me", r.status_code == 200)

    # Профиль из онбординга: имя + пол
    r = client.patch("/me", json={"first_name": "Аня", "gender": "f"}, headers=auth)
    check("profile patch", r.json()["first_name"] == "Аня" and r.json()["gender"] == "f")
    # Повторный вход не должен перетереть имя именем из Telegram
    client.post("/auth/telegram", json={"init_data": ""})
    r = client.get("/me", headers=auth)
    check("name survives re-auth", r.json()["first_name"] == "Аня")

    # Сценарий «Меня накрыло»
    r = client.post("/urge/start", json={"intensity": 8, "trigger": "скука"}, headers=auth)
    check("urge start", r.status_code == 200)
    urge_id = r.json()["id"]
    r = client.patch(
        f"/urge/{urge_id}/complete",
        json={"result": "easier", "selected_distraction": "game"},
        headers=auth,
    )
    check("urge complete", r.status_code == 200 and r.json()["completed"] is True)

    # Отвлечение (мини-игра)
    r = client.post("/distractions/start", json={"type": "game"}, headers=auth)
    check("distraction start", r.status_code == 200)
    d_id = r.json()["id"]
    r = client.patch(
        f"/distractions/{d_id}/complete", json={"duration_seconds": 95}, headers=auth
    )
    check("distraction complete", r.status_code == 200)

    r = client.get("/distractions")
    check("catalog", r.status_code == 200 and "body" in r.json())

    # Прогресс
    r = client.get("/progress/week", headers=auth)
    week = r.json()
    check(
        "progress week",
        week["pauses"] == 1
        and week["eased"] == 1
        and week["top_trigger"] == "скука"
        and week["best_distraction"] == "game",
        str(week),
    )
    r = client.get("/progress/today", headers=auth)
    check("progress today", r.json()["pauses"] == 1)
    r = client.get("/progress/patterns", headers=auth)
    check("patterns", r.json()["triggers"].get("скука") == 1)

    # Настройки
    r = client.get("/settings", headers=auth)
    check("settings defaults", r.json()["sos_duration"] == 5)
    r = client.patch(
        "/settings",
        json={"sos_duration": 10, "evening_reminder_enabled": True, "theme": "blue"},
        headers=auth,
    )
    s = r.json()
    check(
        "settings patch",
        s["sos_duration"] == 10 and s["evening_reminder_enabled"] is True and s["theme"] == "blue",
    )

print("\nВсе проверки прошли.")
os.remove("smoke_test.db")
