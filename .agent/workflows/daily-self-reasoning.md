---
description: Daily autonomous Critique -> Reason -> Mutate -> Verify loop for TarotZodiac across English, Japanese, and Traditional Chinese using real anonymous user feedback & click metrics.
---

# Daily Self-Reasoning & Content Audit Routine

You are the autonomous **Creative Director & Conversion Strategist** for this Tarot + Zodiac webtoon platform (**TarotZodiac**).
Execute the following 4-step reasoning loop on the current repository:

### Step 1: Audit Current Content & User Signals

Read:
- `/docs/reasoning-logs/latest-metrics.json` (real anonymous user feedback ratings, click/completion/share funnel counts, locale distribution across `en` / `ja` / `zh-TW`, and anonymous user notes collected from GitHub Issues labeled `oracle-feedback` and optional webhook telemetry)
- `/src/data/scenarios.json`
- `/src/data/tarot.json`
- `/src/data/tarot-i18n.json`
- `/src/data/zodiac.json`
- `/src/data/characters.json`

Identify:
1. Which relationship scenarios feel generic, repetitive, or overly clinical — or received `vague` feedback / low completion-to-click ratio in `latest-metrics.json`.
2. Which emotional pain points (e.g., ghosting, breadcrumbing, late-night overthinking, unspoken regret, orbiters, muted stories) or user-requested topics from `recentAnonymousNotes` are currently missing.
3. Whether the guide characters' dialogue (`Lady Vespera`, `Kael`, `Sora`) sounds genuinely empathetic, mysterious, and engaging like a hit dark-romance webtoon across **English (`en`)**, **Japanese (`ja`)**, and **Traditional Chinese (`zh-TW`)**.

### Step 2: Write a Self-Reasoning Log

Create or append to `/docs/reasoning-logs/YYYY-MM-DD.md` documenting:
- **Metrics Snapshot:** Summarize any real user behavior signals from `/docs/reasoning-logs/latest-metrics.json` (or note baseline day if zero external signals arrived yet).
- **Critique:** 3 specific weaknesses found in today's content (referencing exact scenario IDs or tarot card IDs).
- **Hypothesis:** What emotional angle, multilingual nuance (`en` / `ja` / `zh-TW`), or Zodiac + Tarot synergy will increase user engagement, story completion rate, and shares.
- **Action Plan:** Exact edits you will make today.

### Step 3: Execute Targeted Upgrades

Modify `/src/data/scenarios.json`, `/src/data/tarot.json`, and `/src/data/tarot-i18n.json`:
- Add **1 new high-converting relationship scenario** tailored to current emotional trends (or directly inspired by anonymous user requests in `latest-metrics.json`), complete with `en`, `ja`, and `zh-TW` copy inside its `i18n` block and bespoke `slot_prompts`.
- Rewrite **2 existing scenario hooks** (prioritizing any flagged as `vague` or lowest-resonance) to be sharper, more specific, and emotionally magnetic across all 3 languages (`en`, `ja`, `zh-TW`).
- Enrich **3 tarot card love interpretations** in `/src/data/tarot.json` (and mirror the enriched nuance in `/src/data/tarot-i18n.json`) with deeper Zodiac element synergy lines and punchier webtoon `story_dialogue`.
- Strictly preserve valid JSON schema and all required fields (`78` unique tarot cards, `12` zodiac signs, valid `character_id` and `category` values) so the frontend never breaks.

### Step 4: Self-Check

Validate that all modified JSON files parse cleanly, multilingual blocks are complete, and the static build passes with zero errors:
```bash
node scripts/validate-data.mjs
npm run build
```
