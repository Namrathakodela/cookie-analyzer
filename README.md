# Cookie Analyzer

Cookie Analyzer is a full-stack privacy and security analysis web app. A user enters a website URL, the backend visits the website using Puppeteer, captures cookies, categorizes them, calculates risk scores, stores analysis history in MongoDB, and displays the results in a clean React dashboard.

## Features

- Analyze cookies from any public HTTP/HTTPS website
- Puppeteer-based cookie capture
- URL normalization and SSRF protection
- Cookie categorization: Essential, Analytics, Marketing, Functional, Third-party, Persistent, Unknown
- Known tracker detection for Google Analytics, Meta/Facebook, Google Ads, Microsoft Clarity, Hotjar, Amazon Ads, and generic trackers
- Privacy and security risk scoring
- GDPR-style automated compliance estimate
- MongoDB analysis history
- PDF report generation using PDFKit
- Modern React dashboard with Tailwind CSS
- Pie charts using Recharts
- Toast notifications using React Toastify

## Tech Stack

### Frontend

- React.js with Vite
- JavaScript JSX
- Tailwind CSS
- React Router DOM
- Axios
- Recharts
- React Toastify

### Backend

- Node.js
- Express.js
- Puppeteer
- Mongoose
- MongoDB
- CORS
- Dotenv
- PDFKit

### Database

- MongoDB Atlas or local MongoDB

## Folder Structure

```txt
cookie-analyzer/
├── client/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/
│       │   └── api.js
│       ├── components/
│       │   ├── URLInput.jsx
│       │   ├── RiskBadge.jsx
│       │   ├── CookieTable.jsx
│       │   ├── CookieDetailCard.jsx
│       │   ├── RiskChart.jsx
│       │   ├── GDPRPanel.jsx
│       │   └── LoadingSpinner.jsx
│       └── pages/
│           ├── Home.jsx
│           └── Dashboard.jsx
│
├── server/
│   ├── package.json
│   ├── index.js
│   ├── config/
│   │   └── db.js
│   ├── routes/
│   │   ├── analyzeRoutes.js
│   │   ├── historyRoutes.js
│   │   ├── cookieRoutes.js
│   │   └── reportRoutes.js
│   ├── controllers/
│   │   ├── analyzeController.js
│   │   ├── historyController.js
│   │   ├── cookieController.js
│   │   └── reportController.js
│   ├── models/
│   │   ├── Analysis.js
│   │   └── CookieInfo.js
│   ├── utils/
│   │   ├── cookieFetcher.js
│   │   ├── riskScorer.js
│   │   ├── cookieCategorizer.js
│   │   ├── trackerDatabase.js
│   │   ├── gdprChecker.js
│   │   └── urlValidator.js
│   └── reports/
│       └── .gitkeep
│
├── .gitignore
├── .env.example
└── README.md
```

## Local Setup

### 1. Open project

```bash
cd cookie-analyzer
```

### 2. Create root `.env`

```env
MONGO_URI=mongodb://127.0.0.1:27017/cookie-analyzer
PORT=5000
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/cookie-analyzer
PORT=5000
CLIENT_URL=http://localhost:5173
```

Never commit real `.env` files to GitHub.

## Backend Setup

```bash
cd server
npm install
npm run dev
```

Backend runs on:

```txt
http://localhost:5000
```

Health check:

```txt
GET http://localhost:5000/api/health
```

## Frontend Setup

Create `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Then run:

```bash
cd client
npm install
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

## API Endpoints

### Health

```http
GET /api/health
```

### Analyze website

```http
POST /api/analyze
Content-Type: application/json

{
  "url": "https://example.com"
}
```

### Get history

```http
GET /api/history
```

### Get cookie information

```http
GET /api/cookie/:name
```

Example:

```txt
GET /api/cookie/_ga
```

### Generate PDF report

```http
POST /api/report
Content-Type: application/json

{
  "analysisId": "mongodb-analysis-id"
}
```

You can also send full analysis data:

```json
{
  "analysis": {
    "url": "https://example.com",
    "riskScore": 50,
    "riskLevel": "Moderate",
    "cookies": []
  }
}
```

## Risk Scoring

Each cookie is scored using these factors:

| Factor | Points |
|---|---:|
| Third-party cookie | 30 |
| Long expiry | 20 |
| Known tracking cookie | 25 |
| Missing HttpOnly flag | 15 |
| Missing Secure flag | 10 |

Risk levels:

| Score | Level |
|---|---|
| 0-30 | Safe |
| 31-60 | Moderate |
| 61-100 | High |

## GDPR Estimate

The GDPR panel is an automated estimate, not legal advice.

It checks:

- Marketing or tracking cookies
- Long expiry cookies
- Third-party trackers
- Possible consent requirement
- Possible third-party sharing warning

## Deployment Plan

### Frontend

Deploy to Vercel.

Recommended environment variable:

```env
VITE_API_BASE_URL=https://your-backend-url.onrender.com
```

### Backend

Deploy to Render.

Recommended environment variables:

```env
MONGO_URI=your-mongodb-atlas-uri
PORT=5000
CLIENT_URL=https://your-vercel-frontend-url.vercel.app
```

Important: Puppeteer on Render may need extra build/runtime support depending on your environment. If Chromium issues occur, use a Puppeteer-compatible Render setup or Docker deployment.

### Database

Use MongoDB Atlas for production.

## Interview Talking Points

- Built a privacy-focused full-stack SaaS-style application
- Used Puppeteer to inspect real website cookies
- Added SSRF protection before visiting external URLs
- Implemented cookie risk scoring engine
- Created known tracker detection logic
- Used MongoDB for analysis history
- Generated PDF reports using PDFKit
- Built a responsive React dashboard using Tailwind CSS and Recharts
- Separated frontend and backend cleanly for deployment

## Future Improvements

- Add user authentication
- Add JWT-based saved reports
- Add scheduled scans
- Add real consent banner detection
- Add deeper tracker database
- Add domain reputation checks
- Add export to CSV
- Add advanced GDPR/CCPA compliance rules
- Add screenshot capture of cookie banners
- Add organization/team dashboard
