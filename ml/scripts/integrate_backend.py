"""
DROP-IN REPLACEMENT for app/ml/model_loader.py in your backend.
Copy this file → replace app/ml/model_loader.py
Also copy models/phishguard_model.pkl → app/ml/phishguard_model.pkl
"""
import os
import re
import math
import joblib
from typing import Tuple, Optional
from urllib.parse import urlparse
from loguru import logger

KEYWORDS  = ["login","verify","secure","bank","update","account","password",
             "confirm","signin","paypal","billing","support","free","lucky",
             "bonus","prize","winner","urgent","suspended","credential"]
TRUSTED   = {"google.com","youtube.com","facebook.com","amazon.com","microsoft.com",
             "apple.com","twitter.com","instagram.com","linkedin.com","github.com",
             "wikipedia.org","reddit.com","netflix.com","spotify.com","paypal.com"}
SUSP_TLDS = {"ru","xyz","tk","ml","ga","cf","gq","top","click","online","site","info"}

FEATURE_COLS = ["url_length","has_https","has_ip","special_char_count","kw_count",
                "has_at_symbol","has_double_slash","subdomain_count","digit_ratio",
                "url_entropy","path_depth","query_params","domain_length","is_trusted",
                "tld_suspicious","hyphen_count","dot_count"]

def _entropy(s):
    if not s: return 0.0
    freq = {}
    for c in s: freq[c] = freq.get(c, 0) + 1
    t = len(s)
    return -sum((f/t)*math.log2(f/t) for f in freq.values())

def _extract_ml_features(url: str) -> list:
    try:
        parsed   = urlparse(url if url.startswith("http") else "https://"+url)
        hostname = (parsed.hostname or "").lower()
        url_l    = url.lower()
        parts    = hostname.split(".")
        domain   = ".".join(parts[-2:]) if len(parts)>=2 else hostname
        tld      = parts[-1] if len(parts)>1 else ""
        has_ip   = bool(re.match(r'^(\d{1,3}\.){3}\d{1,3}$', hostname))
        kw       = sum(1 for k in KEYWORDS if k in url_l)
        feats = {
            "url_length":         len(url),
            "has_https":          int(parsed.scheme == "https"),
            "has_ip":             int(has_ip),
            "special_char_count": sum(url.count(c) for c in "@!#$%^&*~|"),
            "kw_count":           kw,
            "has_at_symbol":      int("@" in url),
            "has_double_slash":   int("//" in (parsed.path or "")),
            "subdomain_count":    max(0, len(parts)-2),
            "digit_ratio":        sum(c.isdigit() for c in hostname)/max(len(hostname),1),
            "url_entropy":        round(_entropy(url), 4),
            "path_depth":         len([p for p in (parsed.path or "").split("/") if p]),
            "query_params":       len(parsed.query.split("&")) if parsed.query else 0,
            "domain_length":      len(domain),
            "is_trusted":         int(domain in TRUSTED),
            "tld_suspicious":     int(tld in SUSP_TLDS),
            "hyphen_count":       hostname.count("-"),
            "dot_count":          url.count("."),
        }
        return [feats[c] for c in FEATURE_COLS]
    except:
        return [0] * len(FEATURE_COLS)


class PhishingMLModel:
    def __init__(self):
        self._model     = None
        self._label_map = {0: "safe", 1: "suspicious", 2: "phishing"}
        self._loaded    = False
        self._fallback  = False

    def load(self) -> bool:
        # Try to load trained sklearn model first
        model_paths = [
            os.path.join(os.path.dirname(__file__), '..', 'models', 'phishguard_model.pkl'),
            os.path.join(os.path.dirname(__file__), 'phishguard_model.pkl'),
            './app/ml/phishguard_model.pkl',
        ]
        for path in model_paths:
            if os.path.exists(path):
                try:
                    data = joblib.load(path)
                    self._model     = data['model']
                    self._label_map = data.get('label_map', self._label_map)
                    self._loaded    = True
                    acc = data.get('accuracy', 0)
                    name = data.get('model_name', 'Unknown')
                    logger.success(f"ML model loaded: {name} (accuracy={acc:.4f}) from {path}")
                    return True
                except Exception as e:
                    logger.warning(f"Failed to load model from {path}: {e}")

        # Fallback to heuristics
        logger.warning("No trained model found. Using heuristic-only mode.")
        logger.info("To train: cd phishguard-ml && python scripts/train.py")
        self._fallback = True
        return True

    def predict_from_url(self, url: str, heuristic_score: float) -> Tuple[str, float]:
        if self._loaded and self._model:
            try:
                features = _extract_ml_features(url)
                pred     = self._model.predict([features])[0]
                proba    = self._model.predict_proba([features])[0]
                label    = self._label_map[int(pred)]
                conf     = float(proba[int(pred)])
                # Blend with heuristic for robustness (80% ML, 20% heuristic)
                blended  = 0.8 * conf + 0.2 * (heuristic_score if label != "safe" else 1 - heuristic_score)
                return label, round(min(blended, 1.0), 4)
            except Exception as e:
                logger.error(f"ML predict error: {e}")

        # Heuristic fallback
        return self._heuristic_classify(heuristic_score)

    @staticmethod
    def _heuristic_classify(score: float) -> Tuple[str, float]:
        if score >= 0.70: return "phishing",   round(score, 4)
        if score >= 0.40: return "suspicious", round(score, 4)
        return "safe", round(1.0 - score, 4)

    @property
    def is_ready(self) -> bool:
        return self._loaded or self._fallback


_instance: Optional[PhishingMLModel] = None

def get_model() -> PhishingMLModel:
    global _instance
    if _instance is None:
        _instance = PhishingMLModel()
    return _instance

def load_model() -> PhishingMLModel:
    m = get_model()
    if not m.is_ready:
        m.load()
    return m
