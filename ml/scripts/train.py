"""
PhishGuard AI — ML Training Script
Run: python scripts/train.py
Trains Random Forest on URL features and saves model to models/
"""
import pandas as pd
import numpy as np
import joblib
import sys
import os
from datetime import datetime
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix
from urllib.parse import urlparse
import re, math

# ── Feature extraction (same as backend) ──────────────────────────
KEYWORDS  = ["login","verify","secure","bank","update","account","password",
             "confirm","signin","paypal","billing","support","free","lucky",
             "bonus","prize","winner","urgent","suspended","credential"]
TRUSTED   = {"google.com","youtube.com","facebook.com","amazon.com","microsoft.com",
             "apple.com","twitter.com","instagram.com","linkedin.com","github.com",
             "wikipedia.org","reddit.com","netflix.com","spotify.com","paypal.com"}
SUSP_TLDS = {"ru","xyz","tk","ml","ga","cf","gq","top","click","link","online","site","info"}

def get_tld(h):        return h.split(".")[-1] if "." in h else ""
def get_domain(h):     parts = h.split("."); return ".".join(parts[-2:]) if len(parts)>=2 else h
def get_subdomains(h): parts = h.split("."); return max(0, len(parts)-2)
def calc_entropy(s):
    if not s: return 0.0
    freq = {}
    for c in s: freq[c] = freq.get(c,0)+1
    t = len(s)
    return -sum((f/t)*math.log2(f/t) for f in freq.values())

def extract_features(url):
    try:
        parsed   = urlparse(url if url.startswith("http") else "https://"+url)
        hostname = (parsed.hostname or "").lower()
        url_l    = url.lower()
        kw_count = sum(1 for k in KEYWORDS if k in url_l)
        domain   = get_domain(hostname)
        tld      = get_tld(hostname)
        has_ip   = bool(re.match(r'^(\d{1,3}\.){3}\d{1,3}$', hostname))
        return {
            "url_length":         len(url),
            "has_https":          int(parsed.scheme == "https"),
            "has_ip":             int(has_ip),
            "special_char_count": sum(url.count(c) for c in "@!#$%^&*~|"),
            "kw_count":           kw_count,
            "has_at_symbol":      int("@" in url),
            "has_double_slash":   int("//" in (parsed.path or "")),
            "subdomain_count":    get_subdomains(hostname),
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
    except:
        return {k: 0 for k in FEATURE_COLS}

FEATURE_COLS = ["url_length","has_https","has_ip","special_char_count","kw_count",
                "has_at_symbol","has_double_slash","subdomain_count","digit_ratio",
                "url_entropy","path_depth","query_params","domain_length","is_trusted",
                "tld_suspicious","hyphen_count","dot_count"]

# ── Main training ──────────────────────────────────────────────────
def main():
    print("=" * 60)
    print("  PhishGuard AI — ML Training Pipeline")
    print("=" * 60)

    # Load dataset
    data_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'phishing_dataset.csv')
    if not os.path.exists(data_path):
        print("❌ Dataset not found. Run generate_dataset.py first.")
        sys.exit(1)

    df = pd.read_csv(data_path)
    print(f"\n📊 Dataset loaded: {len(df)} URLs")
    print(df['label_name'].value_counts().to_string())

    # Extract features
    print("\n🔧 Extracting features...")
    features = [extract_features(url) for url in df['url']]
    X = pd.DataFrame(features)[FEATURE_COLS].values
    y = df['label'].values

    # Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y)
    print(f"   Train: {len(X_train)}  |  Test: {len(X_test)}")

    # Define models
    candidates = {
        "Random Forest":     RandomForestClassifier(n_estimators=200, max_depth=12, random_state=42, n_jobs=-1),
        "Gradient Boosting": GradientBoostingClassifier(n_estimators=150, max_depth=5, learning_rate=0.1, random_state=42),
        "Logistic Reg":      Pipeline([("scaler", StandardScaler()), ("lr", LogisticRegression(max_iter=500, random_state=42))]),
    }

    # Train & compare
    print("\n🤖 Training models:")
    print(f"  {'Model':<25} {'Accuracy':>10} {'CV Score':>10}")
    print("  " + "-"*47)
    best_name, best_model, best_acc = None, None, 0

    for name, model in candidates.items():
        model.fit(X_train, y_train)
        acc = accuracy_score(y_test, model.predict(X_test))
        cv  = cross_val_score(model, X, y, cv=5).mean()
        print(f"  {name:<25} {acc:>10.4f} {cv:>10.4f}")
        if acc > best_acc:
            best_acc, best_name, best_model = acc, name, model

    # Full report for best
    print(f"\n🏆 Winner: {best_name}  (Accuracy: {best_acc:.4f})")
    y_pred = best_model.predict(X_test)
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=["safe","suspicious","phishing"]))

    # Feature importances (RF)
    if hasattr(best_model, 'feature_importances_'):
        print("Feature Importances:")
        imps = sorted(zip(FEATURE_COLS, best_model.feature_importances_), key=lambda x: -x[1])
        for feat, imp in imps[:10]:
            print(f"  {feat:<22} {imp:.4f}  {'█'*int(imp*50)}")

    # Save model
    os.makedirs(os.path.join(os.path.dirname(__file__), '..', 'models'), exist_ok=True)
    out_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'phishguard_model.pkl')
    model_data = {
        "model":        best_model,
        "feature_cols": FEATURE_COLS,
        "label_map":    {0: "safe", 1: "suspicious", 2: "phishing"},
        "accuracy":     best_acc,
        "model_name":   best_name,
        "trained_at":   datetime.now().isoformat(),
        "n_samples":    len(df),
    }
    joblib.dump(model_data, out_path)
    print(f"\n✅ Model saved → {out_path}")
    print("=" * 60)

if __name__ == "__main__":
    main()
