from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    secret_key: str = "dev-only-secret-change-me-in-production-0123456789"
    access_token_minutes: int = 60 * 24 * 7
    database_url: str = "sqlite:///./synq.db"
    cors_origins: str = "http://localhost:5173"
    timezone: str = "Asia/Manila"

    llm_api_key: str = ""
    llm_base_url: str = "https://generativelanguage.googleapis.com/v1beta/openai"
    llm_model: str = "gemini-2.5-flash-lite"
    llm_timeout_seconds: float = 20.0

    foursquare_api_key: str = ""
    overpass_url: str = "https://overpass-api.de/api/interpreter"
    nominatim_url: str = "https://nominatim.openstreetmap.org"
    open_meteo_url: str = "https://api.open-meteo.com/v1/forecast"
    holidays_url: str = "https://date.nager.at/api/v3/PublicHolidays"
    # Nominatim's usage policy requires an identifying User-Agent.
    http_user_agent: str = "synq-backend/0.1 (https://github.com/project-synq)"


@lru_cache
def get_settings() -> Settings:
    return Settings()
