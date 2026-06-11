from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Конфигурация из переменных окружения / .env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    BOT_TOKEN: str = ""
    BOT_USERNAME: str = "PausaCoupleBot"
    DATABASE_URL: str = "sqlite:///./pausa.db"
    JWT_SECRET: str = "change-me-in-production-min-32-bytes!!"
    JWT_TTL_HOURS: int = 24 * 7
    # DEV_MODE разрешает вход без настоящего initData — только для разработки!
    DEV_MODE: bool = True
    WEBAPP_URL: str = "http://localhost:5173"
    CORS_ORIGINS: str = "http://localhost:5173"

    # Безопасный статус виден партнёру 12 часов, потом считается устаревшим.
    STATUS_TTL_HOURS: int = 12

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
