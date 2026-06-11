from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import DistractionSession, User
from ..schemas import DistractionCompleteIn, DistractionOut, DistractionStartIn

router = APIRouter(prefix="/distractions", tags=["distractions"])

# Каталог отвлечений — статичный, фронтенд может строить экраны по нему.
CATALOG = {
    "body": {
        "title": "Быстрое тело",
        "sub": "Переключи мозг через движение.",
        "items": ["20 приседаний", "умыться", "прогулка", "растяжка", "вода"],
    },
    "brain": {
        "title": "Быстрый мозг",
        "sub": "Займи внимание задачей.",
        "items": ["логика", "память", "математика", "внимание", "реакция"],
    },
    "goal": {
        "title": "Быстрая цель",
        "sub": "Вернись к тому, кем хочешь стать.",
        "items": ["кодить 10 минут", "план на завтра", "деньги/цели", "обучение", "порядок"],
    },
    "calm": {
        "title": "Быстрое спокойствие",
        "sub": "Снизь напряжение.",
        "items": ["дыхание", "таймер", "медленный текст", "закрыть глаза", "расслабить тело"],
    },
}


@router.get("")
def get_catalog():
    return CATALOG


@router.post("/start", response_model=DistractionOut)
def start_distraction(
    body: DistractionStartIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = DistractionSession(user_id=user.id, type=body.type)
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.patch("/{session_id}/complete", response_model=DistractionOut)
def complete_distraction(
    session_id: int,
    body: DistractionCompleteIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = db.get(DistractionSession, session_id)
    if session is None or session.user_id != user.id:
        raise HTTPException(status_code=404, detail="Сессия не найдена")
    session.completed = True
    session.duration_seconds = body.duration_seconds
    db.commit()
    db.refresh(session)
    return session
