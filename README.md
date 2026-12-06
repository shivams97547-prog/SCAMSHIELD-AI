# SCAMSHIELD AI

An AI-powered digital scam detection and plain-language threat guidance platform built with React, Vite, Tailwind CSS, Node.js, Express, and server-side Gemini API integration.

## Purpose

SCAMSHIELD AI helps users assess suspicious digital content without visiting dangerous links or exposing sensitive credentials:
- Phishing messages (SMS, WhatsApp, Telegram, social DMs)
- Fraudulent websites & misleading URLs (inspected statically—never auto-visited)
- Suspicious emails & brand impersonation
- Fake offers, giveaways, and fraudulent promotions
- Social engineering & artificial urgency tactics

## Project Structure

```text
SCAMSHIELD-AI/
├── frontend/                 # React + Vite + Tailwind CSS + Lucide React
│   └── src/
│       ├── components/       # Shared UI, risk badges, navigation, disclaimers
│       ├── data/             # Sample legitimate & suspicious cases, safety guides
│       ├── layouts/          # Landing & authenticated workspace/app shell
│       ├── pages/            # All 8 core pages
│       └── services/         # Frontend API client (talks only to backend)
├── backend/                  # Node.js + Express + server-side Gemini integration
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── prompts/
│       ├── routes/
│       ├── services/
│       ├── validators/
│       └── tests/
├── .env.example
└── README.md
```

## Security Principles

- API keys live strictly in backend environment variables (`backend/.env`).
- Suspicious URLs are **never** fetched or visited automatically by client or server.
- Risk scores represent detected warning indicators, **not** statistical fraud probability.
- Absence of detected warnings never implies a website or message is guaranteed safe.
- Users are never asked for real OTPs, passwords, or banking credentials.

## Setup & Running (Development)

1. Install dependencies:
   ```bash
   npm --prefix frontend install
   npm --prefix backend install
   ```

2. Configure backend environment (required for live Gemini AI scans):
   ```bash
   cp backend/.env.example backend/.env
   ```
   Edit `backend/.env` and set `GEMINI_API_KEY` (and keep `PORT=5001`).

3. Start the backend server (`http://localhost:5001`):
   ```bash
   npm run dev:backend
   ```

4. Start the frontend dev server (`http://localhost:5173`):
   ```bash
   npm run dev:frontend
   ```

5. Run backend automated tests:
   ```bash
   npm run test:backend
   ```

## API Endpoints

- `GET /api/health` — Backend health, Phase 2 status, and `aiConfigured` flag
- `POST /api/analyze/message` — SMS, WhatsApp, Telegram, and DM analysis
- `POST /api/analyze/url` — Static URL lexical + AI risk explanation (never visits the URL)
- `POST /api/analyze/email` — Email spoofing, BEC, and phishing analysis
- `POST /api/analyze/offer` — Fake promotion, giveaway, and advance-fee detection
