from datetime import datetime, timezone
from loguru import logger
from app.models.schemas import ScanResult, URLFeatures, ThreatStatus, RiskLevel
from app.utils.feature_extractor import extract_features, compute_heuristic_score
from app.ml.model_loader import get_model
from app.services.history_service import get_history


def _safety_score(label: str, confidence: float) -> int:
    if label == "safe":       return max(50, int(confidence * 100))
    if label == "suspicious": return max(20, int((1.0 - confidence) * 65))
    return max(0, int((1.0 - confidence) * 35))

def _risk_level(label: str, confidence: float) -> RiskLevel:
    if label == "phishing":   return RiskLevel.HIGH
    if label == "suspicious": return RiskLevel.MEDIUM if confidence < 0.65 else RiskLevel.HIGH
    return RiskLevel.LOW if confidence > 0.8 else RiskLevel.MEDIUM


async def analyze_url(url: str) -> ScanResult:
    logger.info(f"Scanning: {url}")
    raw = extract_features(url)

    # Build URLFeatures — only use fields in the schema
    features = URLFeatures(
        url_length=raw["url_length"],
        domain=raw["domain"],
        has_ip=raw["has_ip"],
        special_char_count=raw["special_char_count"],
        suspicious_keyword_count=raw["suspicious_keyword_count"],
        suspicious_keywords_found=raw["suspicious_keywords_found"],
        has_https=raw["has_https"],
        subdomain_count=raw["subdomain_count"],
        path_depth=raw["path_depth"],
        has_at_symbol=raw["has_at_symbol"],
        has_double_slash=raw["has_double_slash"],
        digit_ratio=raw["digit_ratio"],
        domain_age_days=raw.get("domain_age_days"),
        tld=raw["tld"],
    )

    # Trusted domain → immediately SAFE
    if raw.get("is_trusted_domain"):
        result = ScanResult(
            url=url, status=ThreatStatus.safe,
            safety_score=98, confidence_score=0.99,
            risk_level=RiskLevel.LOW, prediction="safe",
            features=features,
            scanned_at=datetime.now(timezone.utc).isoformat(),
            cached=False,
            details={"heuristic_score": 0.02, "reasons": ["Trusted domain — verified safe"], "model_used": "trusted-list"},
        )
        get_history().add(result)
        return result

    # Heuristic + ML
    h_score, reasons = compute_heuristic_score(raw)
    label, confidence = get_model().predict(url, h_score)
    safety = _safety_score(label, confidence)
    risk   = _risk_level(label, confidence)

    result = ScanResult(
        url=url, status=ThreatStatus(label),
        safety_score=safety, confidence_score=round(confidence, 4),
        risk_level=risk, prediction=label,
        features=features,
        scanned_at=datetime.now(timezone.utc).isoformat(),
        cached=False,
        details={"heuristic_score": round(h_score, 4), "reasons": reasons, "model_used": "heuristic"},
    )
    get_history().add(result)
    return result
