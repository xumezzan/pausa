from datetime import date, datetime, timezone

from sqlalchemy import BigInteger, Boolean, Date, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    telegram_id: Mapped[int] = mapped_column(BigInteger, unique=True, index=True)
    username: Mapped[str | None] = mapped_column(String(64), nullable=True)
    first_name: Mapped[str] = mapped_column(String(128), default="")
    # "m" / "f" — для правильных обращений («прошёл/прошла»); задаётся в онбординге
    gender: Mapped[str | None] = mapped_column(String(1), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class UrgeSession(Base):
    """Один проход «Меня накрыло»: сила → триггер → отвлечение → результат."""

    __tablename__ = "urge_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    intensity: Mapped[int | None] = mapped_column(Integer, nullable=True)  # 1..10
    trigger: Mapped[str | None] = mapped_column(String(64), nullable=True)
    selected_distraction: Mapped[str | None] = mapped_column(String(32), nullable=True)
    completed: Mapped[bool] = mapped_column(Boolean, default=False)
    # easier / bit / still — «желание стало слабее?»
    result: Mapped[str | None] = mapped_column(String(16), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class DistractionSession(Base):
    """Отдельное отвлечение вне SOS: игра, дыхание, таймер."""

    __tablename__ = "distraction_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    type: Mapped[str] = mapped_column(String(32))  # breathing/body/game/motivation/timer
    duration_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    completed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class ProgressStat(Base):
    """Дневной агрегат — обновляется при завершении сессий."""

    __tablename__ = "progress_stats"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    date: Mapped[date] = mapped_column(Date, index=True)
    pauses_count: Mapped[int] = mapped_column(Integer, default=0)
    completed_count: Mapped[int] = mapped_column(Integer, default=0)  # волна стала тише
    total_minutes: Mapped[int] = mapped_column(Integer, default=0)
    best_distraction: Mapped[str | None] = mapped_column(String(32), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class UserSettings(Base):
    __tablename__ = "settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, index=True)
    sos_duration: Mapped[int] = mapped_column(Integer, default=5)  # 3/5/10 минут
    favorite_distraction: Mapped[str] = mapped_column(String(32), default="random")
    evening_reminder_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    quiet_mode_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    hide_progress_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    ai_mentor_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    theme: Mapped[str] = mapped_column(String(16), default="lavender")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow
    )
