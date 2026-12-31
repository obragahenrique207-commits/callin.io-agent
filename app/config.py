from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    agent_phone: str = ""
    app_env: str = "development"
    database_path: str = "data/callsafe.db"
    tool_api_key: str = ""
    admin_api_key: str = ""
    webhook_token: str = ""
    callin_api_key: str = ""
    callin_base_url: str = "https://api.callin.io/api"
    callin_agent_id: str = ""
    public_base_url: str = ""
    http_timeout_seconds: float = 5


@lru_cache
def settings():
    return Settings()
