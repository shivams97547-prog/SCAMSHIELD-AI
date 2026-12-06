# SCAMSHIELD AI

An AI-powered digital scam detection and plain-language threat guidance platform built with React, Vite, Tailwind CSS, Node.js, Express, and server-side Gemini API integration.

## Problem Statement

**The Challenge:**
Everyday internet users are targeted daily by increasingly convincing digital scams—ranging from urgent SMS/WhatsApp phishing and spoofed brand emails to fake promotional offers and lookalike URLs. Attackers exploit psychological triggers like fear, urgency, and reward before victims have time to verify authenticity.

**The Gap:**
1. **Opaque Filtering:** Traditional spam filters either silently block threats or show generic warnings without explaining *why* a message or link is dangerous—leaving users unable to recognize similar tactics next time.
2. **Unsafe Verification:** Checking a suspicious link manually forces users to open potentially malicious pages, risking credential theft, device compromise, or tracking.
3. **Lack of Actionable Guidance:** Even when users suspect a scam, they rarely get clear, step-by-step instructions on what to do next or how to protect compromised details.

**Our Solution:**
**SCAMSHIELD AI** acts as an instant, zero-visit digital safety advisor. Users can paste suspicious messages, URLs, emails, or promotional offers to receive:
- **Safe Static & AI Inspection:** Analyzes lexical patterns, impersonation cues, and social-engineering tactics without ever opening or fetching external links.
- **Plain-Language Risk Breakdown:** Explains exact warning indicators clearly so non-technical users understand the threat.
- **Actionable Next Steps:** Delivers practical safety guidance tailored to the scam type without ever requesting sensitive credentials or OTPs.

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
