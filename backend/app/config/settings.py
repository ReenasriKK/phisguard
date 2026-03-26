from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    APP_NAME:    str  = "PhishGuard AI"
    APP_VERSION: str  = "1.0.0"
    API_HOST:    str  = "0.0.0.0"
    API_PORT:    int  = 8000
    CORS_ORIGINS: List[str] = ["*"]
    REDIS_ENABLED: bool = False
    USE_PRETRAINED_NLP: bool = False
    ML_CONFIDENCE_THRESHOLD_PHISHING:   float = 0.70
    ML_CONFIDENCE_THRESHOLD_SUSPICIOUS: float = 0.40
    MAX_HISTORY_RECORDS: int = 1000
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
