# OpenLock — 100% Free & Open-Source Deadlock Coach

Open-source, completely free Deadlock match analytics and personal coaching platform powered by [`deadlock-api.com`](https://deadlock-api.com).

## Features (All 100% Free, Zero Limits)
- **Unlimited Match Analysis (`/match/[matchId]`):** Compares your match against Oracle+ hero benchmarks, highlights the **Main Mistake of the Match**, shows a **Traffic-Light («Светофор»)** breakdown (Farm, Deaths, Combat, Objectives, Item Timings), plots a **Souls Timeline**, and renders a **2D Death Map**.
- **Personal Coach (`/coach`) & Training Drills (`/drills`):** Automatically turns recurring mistakes from your last 10 matches into tracked goals and practice drills.
- **Play Style & All-Hero Progress (`/style`):** Full hero pool progress unlocked for free.
- **Live Hero Tier List (`/tier-list`) & Hero Builds (`/builds`):** Live Oracle+ winrates, copyable in-game build IDs, and average item purchase timings.
- **Friends Leaderboard (`/friends`) & LFG Teammates (`/teammates`).**
- **Free Local Match Uploader (`scripts/uploader.mjs`):** Read-only Steam `httpcache` watcher that submits fresh match salts to `deadlock-api.com` right after your game ends.
- **Steam OpenID 2.0 Login + Instant Steam ID Lookup** (RU / EN bilingual UI).

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Optional Environment Variables

Copy `.env.example` to `.env.local`:
- `SESSION_SECRET` — random string for signing Steam OpenID session cookies.
- `STEAM_API_KEY` — optional Steam Web API key for fetching Steam display names & avatars (Steam OpenID login works even without it).

## Free Local Match Uploader

```bash
node scripts/uploader.mjs
```

## Disclaimer
OpenLock is a community open-source project and is not affiliated with Valve Corporation. Deadlock is a trademark of Valve Corporation.
