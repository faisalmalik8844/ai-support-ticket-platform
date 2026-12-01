from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Support Ticket Management System"
    DEBUG: bool = True
    DATABASE_URL: str = "sqlite:///./support_tickets.db"

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )


settings = Settings()


# Explanation:
# - BaseSettings reads configuration from environment variables.
# - APP_NAME stores our application name.
# - DEBUG controls development/debug configuration.
# - DATABASE_URL tells SQLAlchemy where the database is.
# - SettingsConfigDict tells Pydantic to load .env.
# - settings is the shared configuration object used by other modules.
#
# For example, another file can access:
# from app.core.config import settings
# print(settings.APP_NAME)
