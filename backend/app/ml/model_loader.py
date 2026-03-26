from typing import Tuple, Optional
from loguru import logger
from app.config.settings import settings


class PhishingModel:
    def __init__(self):
        self._ready = False

    def load(self):
        logger.info("Heuristic-only mode active (no PyTorch needed)")
        self._ready = True
        return True

    def predict(self, url: str, heuristic_score: float) -> Tuple[str, float]:
        if heuristic_score >= settings.ML_CONFIDENCE_THRESHOLD_PHISHING:
            return "phishing", round(heuristic_score, 4)
        elif heuristic_score >= settings.ML_CONFIDENCE_THRESHOLD_SUSPICIOUS:
            return "suspicious", round(heuristic_score, 4)
        return "safe", round(1.0 - heuristic_score, 4)

    @property
    def is_ready(self): return self._ready


_instance: Optional[PhishingModel] = None

def get_model() -> PhishingModel:
    global _instance
    if _instance is None:
        _instance = PhishingModel()
        _instance.load()
    return _instance
