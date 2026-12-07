<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/6fa9fcba-dd2f-4452-8537-2fea711831f0

## Run Locally

**Prerequisites:** Node.js (v22+)

1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` (and optionally `SESSION_SECRET`)
3. Run the app:
   `npm run dev`

## Deploy to Vercel

This repository is pre-configured with [`vercel.json`](./vercel.json) and [`api/index.ts`](./api/index.ts) to serve the Vite frontend (`dist/`) alongside the Express API (`/api/*`).

1. Import the GitHub repository in [Vercel](https://vercel.com/new).
2. Add environment variables in Vercel Project Settings (`SESSION_SECRET`, and `GEMINI_API_KEY` if used).
3. Deploy — Vercel will run `npm run build` and route `/api/*` requests to `api/index.ts`.

> **Note:** On Vercel, SQLite falls back to `/tmp/skillshare-hub-data/skillshare.db` with automatic demo seeding on cold starts. For persistent production storage across deployments, connect an external database (such as Postgres or Turso/libSQL).
