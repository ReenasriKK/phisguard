# PhishGuard AI — Phishing Detection Frontend

Real-time ML-powered phishing URL detection system built with React + TypeScript.

## Project Structure

```
src/
├── components/
│   ├── layout/
│   │   └── Navbar.tsx          # Sticky navigation with active states
│   └── ui/
│       ├── ScanResultCard.tsx  # Animated result display with ring score
│       ├── LoadingSpinner.tsx  # Multi-ring scanning animation
│       └── StatCard.tsx        # Dashboard metric cards
├── pages/
│   ├── ScannerPage.tsx         # Main URL scanner (Home)
│   ├── DashboardPage.tsx       # Analytics with Chart.js
│   └── HistoryPage.tsx         # Filterable scan history table
├── services/
│   └── api.ts                  # Axios + mock data
├── hooks/
│   └── useScanner.ts           # Scanner state + localStorage
├── utils/
│   ├── validators.ts           # URL validation
│   └── formatters.ts           # Date/score/color helpers
└── types/
    └── index.ts                # TypeScript interfaces
```

## Setup

```bash
npm install
npm start
```

## Backend Integration

The app calls `http://localhost:8000/scan-url` (POST) with:
```json
{ "url": "https://example.com" }
```

Expected response:
```json
{
  "url": "https://example.com",
  "status": "safe",
  "safety_score": 87,
  "risk_level": "low",
  "scanned_at": "2024-01-01T12:00:00Z",
  "details": {
    "ssl_valid": true,
    "domain_age": "5 years",
    "redirect_count": 0,
    "suspicious_keywords": [],
    "ml_confidence": 0.94
  }
}
```

If the backend is offline, mock data is used automatically for demo purposes.

## Tech Stack
- React 18 + TypeScript
- React Router v6
- Axios (HTTP client)
- Chart.js + react-chartjs-2
- Monospace terminal aesthetic (no Tailwind dependency at runtime)
