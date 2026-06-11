from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .db import Base, engine
from .routers import auth, distractions, progress, settings_router, urge, users

app = FastAPI(title="Pausa API", version="0.1.0")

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
app.include_router(urge.router)
app.include_router(distractions.router)
app.include_router(progress.router)
app.include_router(settings_router.router)


@app.get("/health")
def health():
    return {"status": "ok"}
