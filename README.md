# Sinak (Starter)

Progressive Web App (PWA) starter for UMKM finance tracking + AI-assisted strategy.

## Stack
- Vite + React + TypeScript
- Vite PWA plugin (Workbox) — offline, installable, precache + runtime caching
- Firebase (Auth, Firestore) — optional; rules included
- @google/genai — Gemini API with **structured output (JSON)**

## Quickstart
1. Install deps:
   ```bash
   npm i
   ```
2. Copy `.env.example` to `.env` and fill values.
3. Start dev:
   ```bash
   npm run dev
   ```
4. Build & preview:
   ```bash
   npm run build && npm run preview
   ```

## Environment
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`
- `VITE_GEMINI_API_KEY`

## PWA
- `vite-plugin-pwa` configured with:
  - precache core assets
  - runtime caching: CSS/JS (stale-while-revalidate), images (cache-first), API (network-first)
  - offline fallback `/offline.html`
  - maskable icons (see `/public/icons`)

## Data model (minimal)
- `transactions/{id}`: `{ userId, date(Timestamp ISO), type: 'income'|'expense'|'cogs', category, amountRp (int), notes }`
- `monthly_metrics/{YYYY-MM}`: `{ salesRp, cogsRp, opexRp, grossProfitRp, netProfitRp, grossMargin, netMargin, momSalesPct, topExpenses: [{category, totalRp}] }`

## AI
- See `src/lib/ai/schema.ts` and `src/lib/ai/prompts.ts`
- Uses **structured output** with `responseMimeType: "application/json"` and `responseSchema`

## Firestore Rules
See `firestore.rules` (user-scoped read/write).

---

This skeleton is intentionally small; wire it up to your auth/database and pages as needed.
