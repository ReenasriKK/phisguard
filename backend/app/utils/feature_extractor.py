import re
import math
from urllib.parse import urlparse, parse_qs
from typing import List, Tuple
from loguru import logger

SUSPICIOUS_KEYWORDS = [
    "login","verify","secure","bank","update","account","password",
    "confirm","signin","paypal","billing","support","free","lucky",
    "bonus","prize","winner","urgent","suspended","credential","webscr",
]

TRUSTED_DOMAINS = {
    "google.com","youtube.com","facebook.com","amazon.com","microsoft.com",
    "apple.com","twitter.com","instagram.com","linkedin.com","github.com",
    "wikipedia.org","reddit.com","netflix.com","spotify.com","paypal.com",
    "stackoverflow.com","cloudflare.com","adobe.com","dropbox.com","yahoo.com",
    "bing.com","twitch.tv","pinterest.com","medium.com","zoom.us","slack.com",
    "notion.so","figma.com","whatsapp.com","telegram.org","discord.com",
}

SUSPICIOUS_TLDS = {
    "ru","xyz","tk","ml","ga","cf","gq","top","click","link","online","site","info","pw","cc",
}

IP_PATTERN = re.compile(r'^(\d{1,3}\.){3}\d{1,3}$')


def _get_domain(hostname: str) -> str:
    parts = hostname.split(".")
    return ".".join(parts[-2:]) if len(parts) >= 2 else hostname

def _get_tld(hostname: str) -> str:
    parts = hostname.split(".")
    return parts[-1] if len(parts) > 1 else ""

def _get_subdomain_count(hostname: str) -> int:
    return max(0, len(hostname.split(".")) - 2)

def _entropy(s: str) -> float:
    if not s: return 0.0
    freq: dict = {}
    for c in s: freq[c] = freq.get(c, 0) + 1
    t = len(s)
    return -sum((f/t) * math.log2(f/t) for f in freq.values())


def extract_features(url: str) -> dict:
    try:
        parsed   = urlparse(url)
        hostname = (parsed.hostname or "").lower()
        url_l    = url.lower()
        domain   = _get_domain(hostname)
        tld      = _get_tld(hostname)
        has_ip   = bool(IP_PATTERN.match(hostname))
        kws      = [k for k in SUSPICIOUS_KEYWORDS if k in url_l]

        return {
            "url_length":                len(url),
            "domain":                    domain,
            "tld":                       tld,
            "has_ip":                    has_ip,
            "special_char_count":        sum(url.count(c) for c in "@!#$%^&*~|"),
            "suspicious_keyword_count":  len(kws),
            "suspicious_keywords_found": kws,
            "has_https":                 parsed.scheme == "https",
            "subdomain_count":           _get_subdomain_count(hostname),
            "path_depth":                len([p for p in (parsed.path or "").split("/") if p]),
            "has_at_symbol":             "@" in url,
            "has_double_slash":          "//" in (parsed.path or ""),
            "digit_ratio":               sum(c.isdigit() for c in hostname) / max(len(hostname), 1),
            "domain_age_days":           None,
            "url_entropy":               round(_entropy(url), 4),
            "query_param_count":         len(parse_qs(parsed.query)),
            "is_trusted_domain":         domain in TRUSTED_DOMAINS,
            "tld_suspicious":            tld in SUSPICIOUS_TLDS,
            "hyphen_count":              hostname.count("-"),
            "dot_count":                 url.count("."),
        }
    except Exception as e:
        logger.error(f"Feature extraction error for {url}: {e}")
        return {
            "url_length": len(url), "domain": "", "tld": "",
            "has_ip": False, "special_char_count": 0,
            "suspicious_keyword_count": 0, "suspicious_keywords_found": [],
            "has_https": False, "subdomain_count": 0, "path_depth": 0,
            "has_at_symbol": False, "has_double_slash": False,
            "digit_ratio": 0.0, "domain_age_days": None,
            "url_entropy": 0.0, "query_param_count": 0,
            "is_trusted_domain": False, "tld_suspicious": False,
            "hyphen_count": 0, "dot_count": 0,
        }


def compute_heuristic_score(features: dict) -> Tuple[float, List[str]]:
    # Trusted domain → immediately safe
    if features.get("is_trusted_domain"):
        return 0.02, ["Trusted domain — verified safe"]

    score   = 0.0
    reasons = []

    if features.get("has_ip"):
        score += 0.35; reasons.append("IP address used instead of domain")

    kw = features.get("suspicious_keyword_count", 0)
    if kw >= 3:
        score += 0.28; reasons.append(f"Multiple suspicious keywords: {features.get('suspicious_keywords_found', [])}")
    elif kw >= 1:
        score += 0.10; reasons.append(f"Suspicious keyword: {features.get('suspicious_keywords_found', [])}")

    if not features.get("has_https"):
        score += 0.18; reasons.append("No HTTPS encryption")

    if features.get("tld_suspicious"):
        score += 0.25; reasons.append(f"Suspicious TLD: .{features.get('tld', '')}")

    url_len = features.get("url_length", 0)
    if url_len > 100:
        score += 0.12; reasons.append(f"Very long URL ({url_len} chars)")
    elif url_len > 75:
        score += 0.05

    if features.get("has_at_symbol"):
        score += 0.25; reasons.append("URL contains @ symbol")

    if features.get("has_double_slash"):
        score += 0.12; reasons.append("Double slash in URL path")

    if features.get("subdomain_count", 0) >= 3:
        score += 0.18; reasons.append(f"Excessive subdomains")

    if features.get("digit_ratio", 0) > 0.4:
        score += 0.12; reasons.append("High digit ratio in domain")

    if features.get("hyphen_count", 0) >= 3:
        score += 0.15; reasons.append(f"Many hyphens in domain")

    return min(score, 1.0), reasons
