from pydantic import BaseModel
from typing import Optional, List, Any
from enum import Enum
from datetime import datetime

class ThreatStatus(str, Enum):
    safe       = "safe"
    suspicious = "suspicious"
    phishing   = "phishing"

class RiskLevel(str, Enum):
    LOW    = "Low"
    MEDIUM = "Medium"
    HIGH   = "High"

class URLFeatures(BaseModel):
    url_length:                int
    domain:                    str
    has_ip:                    bool
    special_char_count:        int
    suspicious_keyword_count:  int
    suspicious_keywords_found: List[str]
    has_https:                 bool
    subdomain_count:           int
    path_depth:                int
    has_at_symbol:             bool
    has_double_slash:          bool
    digit_ratio:               float
    domain_age_days:           Optional[int] = None
    tld:                       str

class ScanRequest(BaseModel):
    url: str

class ScanResult(BaseModel):
    url:              str
    status:           ThreatStatus
    safety_score:     int
    confidence_score: float
    risk_level:       RiskLevel
    prediction:       str
    features:         URLFeatures
    scanned_at:       str
    cached:           bool = False
    details:          Optional[dict] = None
