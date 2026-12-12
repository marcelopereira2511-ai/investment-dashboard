# Investment Dashboard

A single-user, read-only dashboard for following a long-term ETF portfolio:
an overview, a dollar-cost-averaging (DCA) view, an ETF scorecard, history and
settings. Authentication with TOTP two-factor.

> Portfolio copy of a personal project, shown as a neutral demo. It ships with
> no real holdings or account data — connect your own Supabase project and your
> own figures.

## Screens

- **Overview** — portfolio snapshot and charts (Recharts).
- **Monthly DCA** — recurring-contribution view.
- **ETF Scorecard** — per-ETF metrics.
- **History** — historical values over time.
- **Auth / Settings** — email + TOTP two-factor sign-in, preferences.

> Status: early foundation (auth + shell + screens). Automated brokerage sync is
> not part of this public copy.

## Tech stack

- **Frontend:** React, Vite, TypeScript, React Router, Tailwind CSS, Recharts.
- **Backend:** Supabase (Auth with TOTP, Postgres, Row-Level Security).

## Getting started

```bash
npm install
cp .env.example .env.local    # your own Supabase project values
npm run dev
```

## Notes

Cleaned, neutral copy for public viewing — no personal holdings, account
identifiers, secrets or environment files are included.
