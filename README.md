# TarotZodiac — Midnight Arcana

A mobile-first, dark-mode webtoon-inspired static web application combining **78-card Tarot spreads** and **Zodiac elemental synergy** around relationship and emotional dilemmas — with full **English**, **Japanese (日本語)**, and **Traditional Chinese (繁體中文)** copy and an autonomous **Daily Self-Reasoning & Content Evolution** loop on GitHub Actions.

## Architecture & Tech Stack
- **Vite + React + TypeScript + Tailwind CSS v4** (`base: './'` for GitHub Pages static deployment)
- **Framer Motion** for 3D Y-axis tarot card flips, bottom-sheet drawers, animated deck shuffling, and Instagram-Stories-style visual novel slides
- **Multilingual Copy (`EN` / `日本語` / `繁體中文`)**: Instant header language switcher persisted in `localStorage`, translating UI chrome, all 12 scenarios, all 3 guide personas, all 12 zodiac signs, and all 78 tarot cards
- **Structured Content Layer (`/src/data/`)**:
  - `scenarios.json` — 12 emotional/relationship hooks (`en`, `ja`, `zh-TW`)
  - `characters.json` — 3 mystical guide personas (`Lady Vespera`, `Kael`, `Sora`) with portraits & SVG/CSS fallbacks
  - `tarot.json` + `tarot-i18n.json` — Complete 78-card deck in English, Japanese, and Traditional Chinese
  - `zodiac.json` — 12 zodiac signs with elements, modalities, and emotional blindspots

## GitHub Automation & Setup Checklist
1. **Push to GitHub** (`git push origin main`).
2. **Enable GitHub Pages**: Go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions** (uses `.github/workflows/deploy.yml`).
3. **Add `GEMINI_API_KEY` Secret**: Go to **Settings → Secrets and variables → Actions** and add `GEMINI_API_KEY`.
4. **Anonymous Feedback & Click Metrics Loop**:
   - **Zero-backend default (GitHub Issues)**: Users can submit optional anonymous resonance signals (`accurate` / `clarity` / `vague` + session click counts) from the final Story Reader slide via pre-filled GitHub Issues labeled `oracle-feedback`.
   - **Optional Lightweight Webhook**: Set `VITE_TELEMETRY_WEBHOOK_URL` (build-time env) to beacon anonymous events to your own endpoint, and `TELEMETRY_WEBHOOK_SUMMARY_URL` (plus optional `TELEMETRY_WEBHOOK_TOKEN`) in GitHub Actions secrets so `scripts/collect-metrics.mjs` merges them into `docs/reasoning-logs/latest-metrics.json`.
5. **Run the Self-Reasoning Loop**: Open **Actions → Daily Self-Reasoning & Content Evolution → Run workflow** (or wait for the daily `00:00 UTC` schedule). It collects anonymous metrics, executes `.agent/workflows/daily-self-reasoning.md`, logs its critique in `docs/reasoning-logs/YYYY-MM-DD.md`, validates JSON schemas (`scripts/validate-data.mjs`), verifies `npm run build`, and pushes updated content to trigger automatic redeployment.

## Local Development
```bash
npm install
npm run dev
node scripts/validate-data.mjs
npm run build
```
