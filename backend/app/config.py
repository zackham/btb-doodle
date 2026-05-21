from functools import lru_cache
from pathlib import Path

from pydantic import Field, computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings for the BTB Doodle backend."""

    model_config = SettingsConfigDict(env_prefix="DOODLE_", env_file=".env", extra="ignore")

    backend_dir: Path = Field(default_factory=lambda: Path(__file__).resolve().parents[1])
    database_url: str | None = None
    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5200",
            "http://localhost:5202",
            "http://127.0.0.1:5200",
            "http://127.0.0.1:5202",
        ]
    )

    @computed_field  # type: ignore[prop-decorator]
    @property
    def database_path(self) -> Path:
        return self.backend_dir / "data" / "doodle.db"

    @computed_field  # type: ignore[prop-decorator]
    @property
    def resolved_database_url(self) -> str:
        if self.database_url:
            return self.database_url
        return f"sqlite+aiosqlite:///{self.database_path}"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
