# TarotZodiac — Midnight Arcana

A mobile-first, dark-mode webtoon-inspired static web application combining a **complete 78-card Tarot deck** with **12-sign Zodiac elemental synergy** around relationship and emotional dilemmas. Includes full **English (`EN`)**, **Japanese (`日本語`)**, and **Traditional Chinese (`繁體中文`)** copy, an Instagram-Stories-style visual novel reading experience, anonymous feedback telemetry, and an automated **Daily Self-Reasoning & Content Evolution** pipeline on GitHub Actions.

---

## Project Aim — Find the Monetization Pattern (Prototype, Not Production)

> **This GitHub project's aim is to find the pattern and the way to monetize** tarot + zodiac relationship readings: which emotional triggers bring users in, which readings they complete and share, what they will pay for, at what price, and how often they return.
>
> **The ultimate production site will not be hosted on GitHub.** This repository and GitHub Pages are the prototype and learning environment only — fast, free, and disposable. The long-term site will run on its own domain with a backend for payments, entitlements, analytics, and SEO.
>
> Every feature built here should answer: *does it help us learn the monetization pattern faster, or is it production polish to defer until the pattern is proven?* Prototype shortcuts must be labeled throwaway.

Key documents:

- [`docs/MONETIZATION_AND_TRIGGER_PLAN.md`](./docs/MONETIZATION_AND_TRIGGER_PLAN.md) — positioning, market baseline, trigger-point map, funnel, pricing architecture, metrics framework, **adjustment mechanism** (experiment protocol, decision gates, pivot options), work breakdown, and 30/60/90-day roadmap.
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — long-term deployment plan: environment strategy, target production architecture, what transfers vs. what is throwaway, strangler-fig migration off GitHub, CI/CD, secrets, privacy/compliance, observability, and launch gates.
- [`docs/EXPERIMENTS.md`](./docs/EXPERIMENTS.md) — experiment log and backlog. Hypotheses, primary metrics, guardrails, and decision rules are recorded **before** each test runs.
- [`docs/DECISIONS.md`](./docs/DECISIONS.md) — decision log (ADR-lite) for material product, monetization, and architecture choices.
- [`docs/TASKS.md`](./docs/TASKS.md) — prioritized master task list across site, video, artwork, and code, with execution protocol and approval gates. Muse runs tasks in order once the owner approves a priority block.
- [`.env.example`](./.env.example) — environment variable contract. Real secrets never go in git; `VITE_*` values are public by definition.

Operating rhythm: weekly funnel review by trigger/language, monthly pivot-or-persevere review against the leap-of-faith assumptions, seasonal campaign retros. See the adjustment mechanism in the monetization plan (§9).

---

## Table of Contents
0. [Project Aim — Find the Monetization Pattern](#project-aim--find-the-monetization-pattern-prototype-not-production)
1. [Architecture & Repository Layout](#architecture--repository-layout)
2. [Local Development & Verification](#local-development--verification)
3. [GitHub Pages Deployment Operations](#github-pages-deployment-operations)
4. [Daily Self-Reasoning & Content Evolution Operations](#daily-self-reasoning--content-evolution-operations)
5. [Anonymous Feedback & Click Metrics Pipeline](#anonymous-feedback--click-metrics-pipeline)
6. [Configuration Reference (Secrets & Env Vars)](#configuration-reference-secrets--env-vars)
7. [Content & Multilingual Maintenance](#content--multilingual-maintenance)
8. [Troubleshooting & Rollback](#troubleshooting--rollback)

---

## Architecture & Repository Layout

- **Framework**: Vite + React 19 + TypeScript + Tailwind CSS v4 (`base: './'` in `vite.config.ts` for portable static export to GitHub Pages).
- **Motion & 3D Interactions**: `framer-motion` (3D Y-axis card flips, slide-up zodiac drawer, curved 9-card tarot fan, tap-to-advance story slides).
- **Client Persistence**: `localStorage` stores reading history (`tarotzodiac_saved_readings_v1`), selected zodiac sign (`tarotzodiac_user_sign_v1`), daily card draw (`tarotzodiac_daily_draw_v1`), active language (`tarotzodiac_locale_v1`), and local funnel click counts (`tarotzodiac_anon_telemetry_v1`).

```text
tarotzodiac/
├── .agent/
│   └── workflows/
│       └── daily-self-reasoning.md   # 4-step Critique -> Reason -> Mutate -> Verify agent prompt
├── .github/
│   └── workflows/
│       ├── deploy.yml                # Static Vite build & GitHub Pages deployment on push to main
│       └── daily-routine.yml         # Scheduled 00:00 UTC self-reasoning & metrics collection job
├── docs/
│   ├── MONETIZATION_AND_TRIGGER_PLAN.md  # Aim, trigger map, pricing, metrics, adjustment mechanism, roadmap
│   ├── DEPLOYMENT.md                     # Long-term production deployment & migration off GitHub
│   ├── EXPERIMENTS.md                    # Experiment log/backlog (hypothesis before launch)
│   ├── DECISIONS.md                      # Decision log (ADR-lite)
│   └── reasoning-logs/
│       ├── latest-metrics.json       # Aggregated 14-day anonymous feedback & click metrics snapshot
│       └── YYYY-MM-DD.md             # Daily self-reasoning critique & changelog (auto-generated)
├── public/
│   └── images/characters/            # Optimized webtoon portraits (vespera.jpg, kael.jpg, sora.jpg)
├── scripts/
│   ├── collect-metrics.mjs           # Pulls `oracle-feedback` GitHub Issues + optional webhook metrics
│   └── validate-data.mjs             # Strict JSON & EN/JA/ZH-TW schema integrity validator
└── src/
    ├── components/
    │   ├── BottomNav.tsx             # Floating obsidian glass nav (Discover / Daily / Wiki / Saved)
    │   ├── CharacterPortrait.tsx     # Webtoon portrait renderer with bespoke SVG/CSS fallback
    │   ├── DailyDrawView.tsx         # Daily single-card love draw with 3D flip & Arcana lore
    │   ├── HomeView.tsx              # Discover screen: EN/JA/ZH-TW switcher, sticky pills, carousels
    │   ├── SavedReadingsView.tsx     # Local reading archive with story replay, share, and delete
    │   ├── StoryReader.tsx           # Full-screen Instagram-Stories reader + expandable Arcana lore
    │   ├── TarotCardVisual.tsx       # 3D-flippable Tarot card with suit/element artwork
    │   ├── TarotRitualStage.tsx      # Shuffle animation + 9-card curved fan + 3-slot reveal tray
    │   ├── WikiView.tsx              # Searchable 78-card Arcana & 12-sign Zodiac dossier wiki
    │   └── ZodiacBottomSheet.tsx     # Slide-up zodiac & partner aspect/Tarot-ruler selector
    ├── data/
    │   ├── i18n/ui.ts                # Complete UI dictionary (en, ja, zh-TW)
    │   ├── characters.json           # 3 guide personas (EN + i18n.ja + i18n['zh-TW'])
    │   ├── scenarios.json            # 12 relationship dilemmas (EN + i18n.ja + i18n['zh-TW'])
    │   ├── tarot.json                # 78-card deck with Golden Dawn decans, RWS symbolism & timing
    │   ├── tarot-i18n.json           # 78 card-specific Japanese & Traditional Chinese wiki entries
    │   ├── zodiac.json               # 12 zodiac signs with houses, Tarot rulers & attachment lore
    │   └── index.ts                  # Typed dataset loaders, locale resolvers & affinity lookups
    └── utils/
        ├── readingEngine.ts          # Deck shuffle, astro-lock synergy, zodiac aspects & story slides
        ├── storage.ts                # Safe localStorage persistence wrappers
        └── telemetry.ts              # Anonymous click events, webhook beacon & GitHub Issue builder
```

---

## Local Development & Verification

Requires **Node.js 20+** (Node 22 recommended).

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server (hot reload)
npm run dev

# 3. Validate all JSON schemas & multilingual coverage (78 cards, 12 signs, 3 guides, scenarios)
node scripts/validate-data.mjs

# 4. Dry-run the anonymous metrics collector locally (writes docs/reasoning-logs/latest-metrics.json)
node scripts/collect-metrics.mjs

# 5. Lint & type-check + static production build
npm run lint
npm run build

# 6. Preview the static production bundle locally
npm run preview
```

---

## GitHub Pages Deployment Operations

Static deployment is handled automatically by `.github/workflows/deploy.yml` on every push to `main` (or via manual `workflow_dispatch`).

### First-Time Setup Checklist
1. **Push your repository to GitHub:**
   ```bash
   git push origin main
   ```
2. **Configure GitHub Pages Source:**
   - Open your repository on GitHub → **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
3. **Verify Permissions:**
   - Open **Settings → Actions → General → Workflow permissions**.
   - Ensure **Read and write permissions** is enabled (required so `daily-routine.yml` can commit evolved JSON content and reasoning logs back to `main`).
4. **Verify Live Build:**
   - Open the **Actions** tab and confirm **Deploy TarotZodiac to GitHub Pages** succeeds and publishes `./dist`.

---

## Daily Self-Reasoning & Content Evolution Operations

The repository is configured to autonomously audit and refine its own content every day at **00:00 UTC** via `.github/workflows/daily-routine.yml`.

### Automated Daily Loop
```text
[00:00 UTC Cron / Manual Trigger]
        │
        ▼
1. node scripts/collect-metrics.mjs
   └─ Pulls last 14 days of `oracle-feedback` GitHub Issues
      + optional external webhook summary -> docs/reasoning-logs/latest-metrics.json
        │
        ▼
2. npx @google/antigravity-cli run --headless --prompt-file .agent/workflows/daily-self-reasoning.md
   └─ Step 1 (Audit): Reads latest-metrics.json + /src/data/*.json
   └─ Step 2 (Reason): Writes critique, hypothesis & plan to docs/reasoning-logs/YYYY-MM-DD.md
   └─ Step 3 (Mutate): Adds 1 new scenario, sharpens 2 hooks, enriches 3 tarot cards (EN/JA/ZH-TW)
   └─ Step 4 (Verify): Self-checks JSON syntax and schema invariants
        │
        ▼
3. Gatekeeping Build Check
   └─ npm ci && node scripts/validate-data.mjs && npm run build
      (Aborts without committing if any JSON or TypeScript error exists)
        │
        ▼
4. Commit & Push ("Antigravity Oracle Bot")
   └─ Commits src/data/ and docs/reasoning-logs/ to main
   └─ Automatically triggers .github/workflows/deploy.yml to redeploy GitHub Pages
```

### Activating & Manually Testing the Loop
1. Go to **Settings → Secrets and variables → Actions → New repository secret**.
2. Add **`GEMINI_API_KEY`** with your Gemini API key.
3. Create the GitHub Issue label **`oracle-feedback`** (optional—GitHub auto-creates it on first issue, or create it under **Issues → Labels** so feedback signals are neatly tagged).
4. Go to **Actions → Daily Self-Reasoning & Content Evolution → Run workflow** to trigger an immediate run.
5. After completion, inspect:
   - The newly created reasoning log under `docs/reasoning-logs/YYYY-MM-DD.md`.
   - The commit diff on `src/data/scenarios.json`, `src/data/tarot.json`, and `src/data/tarot-i18n.json`.
   - The automatically triggered **Deploy TarotZodiac to GitHub Pages** run.

---

## Anonymous Feedback & Click Metrics Pipeline

TarotZodiac collects **strictly anonymous, opt-in behavior signals** (no user accounts, no cookies, no IP/PII storage) to ground daily self-reasoning in real user resonance.

### Channel A: Zero-Backend GitHub Issues (Enabled by Default)
1. During a session, `src/utils/telemetry.ts` tracks local anonymous counts (`scenario_click`, `ritual_start`, `reading_complete`, `share_click`) in `localStorage`.
2. On the **Final Verdict slide** of `StoryReader`, users can tap a resonance reaction (`🔥 Hit home` / `🌙 Clear insight` / `❄️ Too vague`), optionally write a short prompt request, and click **Send Anonymous Signal**.
3. That opens a pre-filled GitHub Issue labeled `oracle-feedback` containing a structured JSON block:
   ```json
   {
     "schema": "tarotzodiac-oracle-signal/v1",
     "scenarioId": "ex-midnight-thoughts",
     "locale": "zh-TW",
     "rating": "accurate",
     "note": "Would love a reading about muted Instagram stories",
     "sessionClicks": {
       "ex-midnight-thoughts:scenario_click": 1,
       "ex-midnight-thoughts:reading_complete": 1
     },
     "submittedAt": "2026-12-07T10:00:00.000Z"
   }
   ```
4. Every midnight UTC, `scripts/collect-metrics.mjs` queries the repository's `oracle-feedback` issues (last 14 days) using `GITHUB_TOKEN` and aggregates them into `docs/reasoning-logs/latest-metrics.json`.

### Channel B: Optional Lightweight Webhook (Cloudflare Worker / Vercel / Custom)
If you want automatic click beacons without requiring users to submit a GitHub Issue:
1. Deploy a lightweight endpoint that accepts `POST` JSON events from `navigator.sendBeacon` (and exposes a `GET` summary endpoint).
2. Set **`VITE_TELEMETRY_WEBHOOK_URL`** as a repository variable/env during `npm run build` in `.github/workflows/deploy.yml`.
3. Set **`TELEMETRY_WEBHOOK_SUMMARY_URL`** (and optional **`TELEMETRY_WEBHOOK_TOKEN`**) in GitHub Actions secrets.
4. Expected JSON response shape for `GET $TELEMETRY_WEBHOOK_SUMMARY_URL`:
   ```json
   {
     "clicks": {
       "ex-midnight-thoughts": 142,
       "situationship-future": 98
     },
     "signals": [
       {
         "scenarioId": "ex-midnight-thoughts",
         "locale": "ja",
         "rating": "accurate",
         "note": "Optional anonymous comment",
         "submittedAt": "2026-12-07T09:15:00.000Z"
       }
     ]
   }
   ```

---

## Configuration Reference (Secrets & Env Vars)

| Name | Scope | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | GitHub Actions Secret | **Yes** (for daily loop) | Authenticates headless Antigravity/Gemini CLI in `daily-routine.yml` |
| `GITHUB_TOKEN` | Automatic in Actions | Automatic | Reads `oracle-feedback` issues and commits evolved content |
| `TELEMETRY_WEBHOOK_SUMMARY_URL` | GitHub Actions Secret | Optional | Pulls aggregated external webhook click/feedback stats into `latest-metrics.json` |
| `TELEMETRY_WEBHOOK_TOKEN` | GitHub Actions Secret | Optional | Bearer token sent in `Authorization` header when fetching `TELEMETRY_WEBHOOK_SUMMARY_URL` |
| `VITE_TELEMETRY_WEBHOOK_URL` | Vite Build Env | Optional | Frontend `sendBeacon` destination for live anonymous funnel events |
| `VITE_GITHUB_REPO` | Vite Build Env | Optional | Overrides target `owner/repo` for GitHub Issue feedback links (default: `nodeshk/tarotzodiac`) |

---

## Content & Multilingual Maintenance

All content edits must preserve schema validity across **all 3 languages (`en`, `ja`, `zh-TW`)**:

- **Adding/Editing Scenarios (`src/data/scenarios.json`)**:
  - `category` must be one of: `Reunion / Ex`, `Secret Feelings`, `Situationship`, `Compatibility`.
  - `character_id` must match an ID in `src/data/characters.json` (`vespera`, `kael`, or `sora`).
  - Include both `i18n.ja` and `i18n["zh-TW"]` blocks with `title`, `subtitle`, `mood_tag`, `hook_question`, and `slot_prompts`.
- **Editing Tarot Cards (`src/data/tarot.json` + `src/data/tarot-i18n.json`)**:
  - Keep exactly **78 unique cards** (`22 Major Arcana`, `14 Wands`, `14 Cups`, `14 Swords`, `14 Pentacles`).
  - Mirror any newly refined card dialogue or love meanings in `src/data/tarot-i18n.json` under the matching card `id`.
- **Replacing Character Portraits**:
  - Replace `public/images/characters/vespera.jpg`, `kael.jpg`, or `sora.jpg` (recommended `540×720` 3:4 aspect ratio, compressed `<120 KB` JPEG/WebP for fast mobile loading).
  - If an image fails to load, `CharacterPortrait.tsx` automatically falls back to a bespoke dark-mode SVG/CSS mystic portrait.
- **Always validate before committing**:
  ```bash
  node scripts/validate-data.mjs && npm run build
  ```

---

## Troubleshooting & Rollback

- **`daily-routine.yml` fails on `git push` (HTTP 403)**:
  - Go to **Settings → Actions → General → Workflow permissions** and enable **Read and write permissions**.
- **`daily-routine.yml` fails on `validate-data.mjs`**:
  - The automated build gate intentionally blocks malformed JSON or missing `ja`/`zh-TW` translations from reaching `main`. Check the Actions log to see which card/scenario ID failed validation.
- **Reverting an Automated Content Update**:
  - Every daily update is an isolated commit authored by `Antigravity Oracle Bot` (`chore(oracle): daily self-reasoning content update`). Revert cleanly with:
    ```bash
    git revert <commit-sha>
    git push origin main
    ```
- **GitHub Pages shows a blank screen or broken asset paths**:
  - Confirm `base: './'` is intact in `vite.config.ts` and that **Settings → Pages → Source** is set to **GitHub Actions** (not "Deploy from a branch").
