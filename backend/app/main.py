from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .db import Base, engine
from .routers import auth, boundaries, checkins, couples, progress, sos, statuses, support, users

app = FastAPI(title="Pausa Couple API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def init_db() -> None:
    # Для MVP создаём таблицы напрямую; для продакшена есть Alembic.
    Base.metadata.create_all(bind=engine)


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(couples.router)
app.include_router(statuses.router)
app.include_router(sos.router)
app.include_router(boundaries.router)
app.include_router(support.router)
app.include_router(progress.router)
app.include_router(checkins.router)


@app.get("/health")
def health():
    return {"status": "ok"}
