from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

StatusType = Literal["green", "yellow", "blue", "red", "gray"]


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

    model_config = {"from_attributes": True}


class UserPatch(BaseModel):
    first_name: str | None = None


# ---------- Couple ----------
class InviteOut(BaseModel):
    invite_code: str
    link: str


class JoinIn(BaseModel):
    invite_code: str


class PartnerPublic(BaseModel):
    """Публичная информация о партнёре — без личных данных."""

    first_name: str
    username: str | None


class CoupleOut(BaseModel):
    id: int
    status: str
    partner: PartnerPublic | None


# ---------- Statuses ----------
class StatusIn(BaseModel):
    status_type: StatusType
    intensity: int | None = Field(default=None, ge=1, le=10)
    note: str | None = Field(default=None, max_length=500)


class MyStatusOut(BaseModel):
    status_type: str
    created_at: datetime


class PartnerStatusOut(BaseModel):
    """Партнёр видит только тип статуса и время — никаких заметок и intensity."""

    status_type: str
    created_at: datetime


class StatusesCurrentOut(BaseModel):
    mine: MyStatusOut | None
    partner: PartnerStatusOut | None


# ---------- SOS ----------
class SosStartIn(BaseModel):
    mode: str = "sos"


class SosOut(BaseModel):
    id: int
    mode: str
    completed: bool
    result: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class SosCompleteIn(BaseModel):
    result: str = Field(max_length=128)
    trigger: str | None = Field(default=None, max_length=64)


# ---------- Boundaries ----------
class BoundaryOut(BaseModel):
    id: int
    rule_key: str
    enabled: bool

    model_config = {"from_attributes": True}


class BoundaryPatch(BaseModel):
    enabled: bool


# ---------- Support ----------
class SupportIn(BaseModel):
    message_type: Literal["pause", "request", "reply", "tenderness"]
    text: str = Field(max_length=300)


# ---------- Progress ----------
class WeekProgressOut(BaseModel):
    pauses: int
    calmer: int
    respected: int
    sos_completed: int
    top_trigger: str | None
    top_actions: list[str]


class PatternsOut(BaseModel):
    triggers: dict[str, int]
    actions: dict[str, int]


# ---------- Checkins ----------
class CheckinIn(BaseModel):
    feeling: Literal["calm", "closer", "joy", "tired", "anxious", "shame", "talk"]
    note: str | None = Field(default=None, max_length=500)


class CheckinOut(BaseModel):
    id: int
    feeling: str
    created_at: datetime

    model_config = {"from_attributes": True}
