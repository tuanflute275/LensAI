from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://lensai:lensai@localhost:5432/lensai"
    redis_url: str = "redis://localhost:6379/0"

    secret_key: str = "CHANGE_ME_USE_OPENSSL_RAND_HEX_32"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 30

    openai_api_key: str = ""
    anthropic_api_key: str = ""
    ai_provider: str = "openai"  # openai | anthropic | ollama
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llava"

    s3_endpoint_url: str = "http://localhost:9000"
    s3_access_key: str = "minioadmin"
    s3_secret_key: str = "minioadmin"
    s3_bucket: str = "lensai"

    cors_origins: str = "http://localhost:3000,http://localhost:19006"
    max_upload_size_mb: int = 10
    environment: str = "development"

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",")]

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
