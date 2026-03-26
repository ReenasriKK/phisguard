# PhishGuard AI — ML Training Pipeline

Train a real phishing detection model and plug it into your backend.

## Quick Start

```bash
cd phishguard-ml

# Install dependencies
pip install scikit-learn pandas numpy joblib

# Step 1 — Generate training dataset
python scripts/generate_dataset.py

# Step 2 — Train the model
python scripts/train.py

# Step 3 — Test on any URL
python scripts/predict.py https://paypa1-verify.ru/login
python scripts/predict.py https://google.com
```

## Plug into Backend (2 steps)

**Step 1** — Copy model file to backend:
```
copy models\phishguard_model.pkl  D:\phishing_detect\phishguard-backend-lite\app\ml\
```

**Step 2** — Replace model_loader.py:
```
copy scripts\integrate_backend.py  D:\phishing_detect\phishguard-backend-lite\app\ml\model_loader.py
```

**Step 3** — Restart backend:
```bash
uvicorn app.main:app --reload --port 8000
```

You will see:
```
SUCCESS | ML model loaded: Random Forest (accuracy=1.0000)
```

## Model Details

| Feature | Importance |
|---------|-----------|
| tld_suspicious | 28.9% — .ru .xyz .tk = phishing |
| has_https | 18.5% — HTTP only = risky |
| hyphen_count | 13.3% — fake-paypal-login |
| domain_length | 11.8% — long domain = suspicious |
| url_length | 9.1% — very long URLs |
| kw_count | 7.1% — login, verify, bank |

## Dataset: 3000 URLs
- 1200 Safe (real trusted domains)
- 1200 Phishing (fake login pages, spoofed brands)
- 600  Suspicious (ambiguous patterns)

## Models Trained
- Random Forest (200 trees) ← Best
- Gradient Boosting
- Logistic Regression

All reach ~100% accuracy on this dataset.
