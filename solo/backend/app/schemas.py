from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

# ---------- Auth ----------
class TelegramAuthIn(BaseModel):
    init_data: str = ""


class AuthOut(BaseModel):
    token: str
    user: "UserOut"


# ---------- Users ----------
class UserOut(BaseModel):
    id: int
    telegram_id: int
    username: str | None
    first_name: str
    gender: str | None = None

    model_config = {"from_attributes": True}


class UserPatch(BaseModel):
    first_name: str | None = Field(default=None, max_length=128)
    gender: Literal["m", "f"] | None = None


# ---------- Urge ----------
class UrgeStartIn(BaseModel):
    intensity: int = Field(ge=1, le=10)
    trigger: str = Field(max_length=64)


class UrgeOut(BaseModel):
    id: int
    intensity: int | None
    trigger: str | None
    selected_distraction: str | None
    completed: bool
    result: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class UrgeCompleteIn(BaseModel):
    result: Literal["easier", "bit", "still"]
    selected_distraction: str = Field(max_length=32)


# ---------- Distractions ----------
class DistractionStartIn(BaseModel):
    type: str = Field(max_length=32)


class DistractionOut(BaseModel):
    id: int
    type: str
    duration_seconds: int | None
    completed: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class DistractionCompleteIn(BaseModel):
    duration_seconds: int = Field(ge=0)


# ---------- Progress ----------
class DayProgressOut(BaseModel):
    pauses: int
    eased: int
    total_minutes: int


class WeekProgressOut(BaseModel):
    pauses: int
    eased: int
    top_trigger: str | None
    best_distraction: str | None
    total_minutes: int


class PatternsOut(BaseModel):
    triggers: dict[str, int]
    distractions: dict[str, int]


# ---------- Settings ----------
class SettingsOut(BaseModel):
    sos_duration: int
    favorite_distraction: str
    evening_reminder_enabled: bool
    quiet_mode_enabled: bool
    hide_progress_enabled: bool
    ai_mentor_enabled: bool
    theme: str

    model_config = {"from_attributes": True}


class SettingsPatch(BaseModel):
    sos_duration: Literal[3, 5, 10] | None = None
    favorite_distraction: str | None = Field(default=None, max_length=32)
    evening_reminder_enabled: bool | None = None
    quiet_mode_enabled: bool | None = None
    hide_progress_enabled: bool | None = None
    ai_mentor_enabled: bool | None = None
    theme: Literal["lavender", "blue"] | None = None
