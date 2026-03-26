"""
PhishGuard AI — Prediction Script
Run: python scripts/predict.py https://example.com
Tests the trained model on any URL
"""
import sys
import os
import joblib
import math
import re
from urllib.parse import urlparse

KEYWORDS  = ["login","verify","secure","bank","update","account","password",
             "confirm","signin","paypal","billing","support","free","lucky",
             "bonus","prize","winner","urgent","suspended","credential"]
TRUSTED   = {"google.com","youtube.com","facebook.com","amazon.com","microsoft.com",
             "apple.com","twitter.com","instagram.com","linkedin.com","github.com",
             "wikipedia.org","reddit.com","netflix.com","spotify.com","paypal.com"}
SUSP_TLDS = {"ru","xyz","tk","ml","ga","cf","gq","top","click","online","site","info"}

def calc_entropy(s):
    if not s: return 0.0
    freq = {}
    for c in s: freq[c] = freq.get(c, 0) + 1
    t = len(s)
    return -sum((f/t)*math.log2(f/t) for f in freq.values())

def extract_features(url):
    parsed   = urlparse(url if url.startswith("http") else "https://"+url)
    hostname = (parsed.hostname or "").lower()
    url_l    = url.lower()
    parts    = hostname.split(".")
    domain   = ".".join(parts[-2:]) if len(parts)>=2 else hostname
    tld      = parts[-1] if len(parts)>1 else ""
    has_ip   = bool(re.match(r'^(\d{1,3}\.){3}\d{1,3}$', hostname))
    kw_count = sum(1 for k in KEYWORDS if k in url_l)
    return {
        "url_length":         len(url),
        "has_https":          int(parsed.scheme == "https"),
        "has_ip":             int(has_ip),
        "special_char_count": sum(url.count(c) for c in "@!#$%^&*~|"),
        "kw_count":           kw_count,
        "has_at_symbol":      int("@" in url),
        "has_double_slash":   int("//" in (parsed.path or "")),
        "subdomain_count":    max(0, len(parts)-2),
        "digit_ratio":        sum(c.isdigit() for c in hostname)/max(len(hostname),1),
        "url_entropy":        round(calc_entropy(url), 4),
        "path_depth":         len([p for p in (parsed.path or "").split("/") if p]),
        "query_params":       len(parsed.query.split("&")) if parsed.query else 0,
        "domain_length":      len(domain),
        "is_trusted":         int(domain in TRUSTED),
        "tld_suspicious":     int(tld in SUSP_TLDS),
        "hyphen_count":       hostname.count("-"),
        "dot_count":          url.count("."),
    }

def predict(url):
    model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'phishguard_model.pkl')
    if not os.path.exists(model_path):
        print("❌ No model found. Run: python scripts/train.py")
        return

    data     = joblib.load(model_path)
    model    = data['model']
    feat_cols= data['feature_cols']
    label_map= data['label_map']

    feats    = extract_features(url)
    X        = [[feats[c] for c in feat_cols]]
    pred     = model.predict(X)[0]
    proba    = model.predict_proba(X)[0]
    label    = label_map[pred]
    conf     = proba[pred]

    ICONS = {"safe": "✅", "suspicious": "⚠️", "phishing": "🚨"}
    print(f"\n{'='*50}")
    print(f"  PhishGuard AI — URL Analysis")
    print(f"{'='*50}")
    print(f"  URL:        {url}")
    print(f"  Result:     {ICONS[label]}  {label.upper()}")
    print(f"  Confidence: {conf*100:.1f}%")
    print(f"  Safe:       {proba[0]*100:.1f}%")
    print(f"  Suspicious: {proba[1]*100:.1f}%")
    print(f"  Phishing:   {proba[2]*100:.1f}%")
    print(f"\n  Key Features:")
    for k in ["has_https","has_ip","kw_count","tld_suspicious","is_trusted"]:
        print(f"    {k:<22}: {feats[k]}")
    print(f"{'='*50}\n")

if __name__ == "__main__":
    urls = sys.argv[1:] if len(sys.argv) > 1 else [
        "https://google.com",
        "http://paypa1-verify.ru/login",
        "https://secure-amazon-login.xyz/account",
    ]
    for url in urls:
        predict(url)
