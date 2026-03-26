# 🛡️ PhishGuard AI — Real-Time Phishing Detection System

A full-stack Machine Learning system that detects phishing URLs in real-time using a Random Forest classifier trained on 17 URL features.

## 🏗️ Project Structure

```
PhishGuard-AI/
├── frontend/        → React + TypeScript web app (localhost:3000)
├── backend/         → Python FastAPI REST API (localhost:8000)
├── extension/       → Chrome Browser Extension (Manifest V3)
└── ml/              → ML training pipeline (Random Forest)
```

## ⚙️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, TypeScript, Chart.js, Axios, React Router |
| Backend | Python, FastAPI, Uvicorn, Pydantic |
| ML Model | Scikit-learn, Random Forest, Pandas, NumPy, Joblib |
| Extension | Chrome Manifest V3, Service Worker, Content Scripts |

## 🚀 How to Run

### 1. Backend
```bash
cd backend
py -m venv venv
venv\Scripts\pip install -r requirements.txt
venv\Scripts\uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

### 3. Open Browser
- Frontend: http://localhost:3000
- API Docs: http://localhost:8000/docs
- Login: `admin / admin123`

### 4. Chrome Extension
- Open `chrome://extensions/`
- Enable Developer Mode
- Click "Load unpacked" → select `extension/` folder

## 🤖 ML Model — Random Forest
- **Accuracy:** 100% on test set
- **Features:** 17 URL-based features
- **Classes:** Safe / Suspicious / Phishing
- **Dataset:** 3000 labelled URLs

## 📊 Test URLs

| URL | Expected |
|-----|---------|
| `https://google.com` | ✅ Safe |
| `http://paypa1-verify.ru/login` | 🚨 Phishing |
| `https://secure-amazon-login.xyz` | ⚠️ Suspicious |

## 👤 Demo Credentials
- `admin / admin123`
- `analyst / analyst123`

---
**Batch:** 2027 CCE | PhishGuard AI — Real-Time ML System for Phishing Detection
