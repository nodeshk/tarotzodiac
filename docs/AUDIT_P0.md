# TarotZodiac — P0 Audit & Implementation Notes

- Date: 2026-12-31
- Scope: P0-1 … P0-8 (site + code), approved by owner 2026-12-31 ("run P0+P1 yourself")
- Method: full source mirrored to a Linux VM; `npm install`, `npm run build`
  (tsc + vite), `npx oxlint src`, `node scripts/validate-data.mjs`, code walk of
  every view (Home / Daily / Wiki / Saved / ZodiacBottomSheet /
  TarotRitualStage / StoryReader) in EN / JA / zh-TW data paths, plus
  `npm run test:p0` (see Verification). No real device / real browser walk was
  available to this worker — visual and on-device checks remain owner-side.

---

## P0-1 Audit — bugs found

### Fixed in this change (safe, verified by build/lint/test)

| # | Bug | Fix |
|---|---|---|
| A1 | Fictional social proof everywhere: `readers_today`/`readers_display` (7.9k–18.4k) on hero, poster cards, filtered grid; "#1 Tonight" / "Most Pulled Right Now" / ranked shelf implied measured popularity. Sorting itself used the invented counts. | P0-5: data fields, type fields, and UI copy removed; editorial order only; honest labels ("Featured Tonight", "Midnight Questions" ×3). Validator now fails if the fields return. |
| A2 | Feedback note input called `submitAnonymousFeedback` on **every keystroke** — one telemetry event (and webhook POST, if configured) per character typed. | Submit on blur only, and only with a non-empty note. |
| A3 | `ZodiacBottomSheet` kept stale state: it is always mounted, so sign/partner-picker state from a previous scenario (or a sign changed in the header) leaked into the next open. | App remounts the sheet keyed by `scenarioId + userSignId`. |
| A4 | StoryReader card lore/keywords rendered raw English (`card.keywords`, `symbolism`, `advice`, `timing`, `archetype`, `astrology`) in JA/zh-TW. | All resolved through `resolveTarotCard(card, locale)`. |
| A5 | `index.html` disabled pinch zoom (`maximum-scale=1, user-scalable=no`) — accessibility failure. | Removed; viewport is `width=device-width, initial-scale=1, viewport-fit=cover`. |
| A6 | No deep links, no UTM capture, no funnel analytics: video traffic landed on generic home and nothing was measurable (the P0 gap itself). | P0-2/3/4 below. |
| A7 | Single 852.8 kB JS chunk; every character portrait `loading="eager"` with no dimensions. | P0-8 below. |

### Found, not fixed (needs owner/product call or larger change)

| # | Issue | Recommendation |
|---|---|---|
| B1 | Saved readings store `verdictTitle`/`verdictSummary`/`scenarioTitle` in the language of completion; reopening under another locale mixes languages in Saved list and text-share (slides themselves re-localize). Share-card export now recomputes the verdict in the current locale, but the archive list still shows the stored strings. | Recompute verdict from drawn cards on open/share everywhere; keep stored strings only as fallback. Small change, touches Saved + `formatShareableReading` — do with P2 saved-report work. |
| B2 | Daily draw allows unlimited same-day redraws (button is labeled redraw, so this may be intended) and keeps showing today's card after switching sign, now labeled with the new sign. | Decide: one draw per day per sign (ritual integrity) vs free redraw. If one-per-day, key the record by date+sign. |
| B3 | Hardcoded English `aria-label`s (nav, close buttons, dialogs) in all locales. | Move into `UI_COPY` ×3; mechanical. |
| B4 | No consent UI exists yet, so analytics consent (P0-4) defaults to local-queue-only and the webhook path is dormant until a consent surface ships (P2-5 trust pages). Existing feedback webhook (`telemetry.ts`) still fires on explicit feedback submit when configured — that is a user-initiated action, kept as-is. | Ship consent banner/toggle with P2-5; then call `setAnalyticsConsent`. |
| B5 | `tarot-i18n.json` (193 kB) + `tarot.json` (97 kB) ship in the initial chunk for every visitor, including EN. | Locale-split tarot i18n behind dynamic import with a sync-cache + re-render; est. −90–130 kB gzip initial for EN. Needs care to avoid English flash in JA/zh-TW. |
| B6 | Unused assets in repo (`src/assets/hero.png`, `react.svg`, `vite.svg` not referenced) and `CarouselShelf` ranked mode now unused. | Delete in a cleanup commit (owner approval for deletions). |
| B7 | StoryReader/Ritual overlays are not focus-trapped; Esc works in StoryReader only. | Add focus trap + Esc to sheet/ritual with the B3 a11y pass. |

---

## What shipped per task

### P0-7 New Year seasonal scenario (first, January peak)
- `new-year-love-forecast` in `src/data/scenarios.json` — full schema
  (title/subtitle/mood_tag/hook_question/slot_prompts × EN/JA/zh-TW),
  character `vespera`, new `Seasonal` category + `seasonal` shelf_tag.
- Placement: dedicated seasonal shelf on Home (under hero, above Midnight
  Questions) + `Seasonal` category filter pill ×3.
- **Owner copy approval pending** — Muse-drafted in all 3 languages;
  JA/zh-TW need native-quality review before promotion in videos.
  Un-feature / retire the shelf after January (P3-4 seasonal system).

### P0-2 Trigger-chip home shelf (EXP-001)
- "What happened tonight?" shelf is now the first shelf on Home:
  silence → `ex-midnight-thoughts`, ex → `will-they-come-back`,
  no label → `define-the-relationship`, mixed signals →
  `pull-away-when-close`, secret crush → `secret-crush-confession`,
  should I text → `should-i-text-first` (new full scenario ×3, character
  `kael`, Situationship shelf; this pulls the P3-3 scenario forward because
  the chip needs a real destination).
- Chips defined in `src/data/triggers.ts` (labels ×3, owner review pending
  for JA/zh-TW). Click fires `trigger_chip_clicked` + `scenario_viewed`
  (source `trigger_chip`) and opens the zodiac sheet for that scenario.

### P0-3 Deep links + UTM
- `src/utils/deepLink.ts`: `parseDeepLink`, `captureAttribution`
  (session copy updates per landing; first-touch localStorage copy written
  once, never overwritten), `buildShareUrl` / `buildCurrentShareUrl`
  (relative `./?…` default = redirect-safe across the GitHub Pages →
  production move, DEC-2026-007), `syncUrlToScenario` (address bar always
  holds a shareable scenario+lang link, UTM preserved).
- On load: `lang` overrides saved locale (and is saved), `scenario` opens
  that scenario's zodiac sheet directly, `trigger` + UTM stored and merged
  into every analytics event. Invalid scenario/lang/trigger are ignored.

**Exact video link template** (replace origin after domain migration;
path/params never change):

```text
https://<host>/<path>/?scenario=<scenario-id>&lang=<en|ja|zh-TW>&trigger=<trigger-id>&utm_source=<tiktok|youtube|instagram>&utm_medium=video&utm_campaign=<batch-id>&utm_content=<video-id>
```

Example (JA should-I-text video, batch 1):

```text
./?scenario=should-i-text-first&lang=ja&trigger=should-i-text&utm_source=tiktok&utm_medium=video&utm_campaign=batch1&utm_content=ja-03
```

Scenario ids: `new-year-love-forecast`, `ex-midnight-thoughts`,
`will-they-come-back`, `situationship-future`, `define-the-relationship`,
`should-i-text-first`, `pull-away-when-close`, `secret-crush-confession`,
`who-else-in-mind`, `slow-fade-truth`, `reunion-worth-it`,
`karmic-or-soulmate`, `late-night-chemistry`, `power-dynamic-shift`.
Trigger ids: `silence`, `ex`, `no-label`, `mixed-signals`, `secret-crush`,
`should-i-text`.

### P0-4 Analytics taxonomy
- `src/utils/analytics.ts`: typed `track()` with events `scenario_viewed`,
  `trigger_chip_clicked`, `reading_started`, `ritual_card_picked`,
  `reading_completed`, `verdict_viewed`, `share_card_exported`,
  `share_card_shared`, `saved_reading`, `daily_draw`, plus P2 stubs
  `paywall_viewed` / `purchase_started` / `purchase_completed`
  (`trackPaywallViewed` etc., not wired to any free surface).
- Props: `language`, `trigger`, `scenario_id`, `character_id`, `source`,
  `user_sign`, `partner_sign`, `experiment_id`, `variant`, `utm_*`
  (attribution auto-merged), `anonymous_id`, `session_id`, timestamp —
  matching plan §8.
- Privacy: no PII (known-PII keys dropped, strings capped at 120 chars);
  default = capped on-device queue only (200 events, localStorage) +
  `tarotzodiac:analytics` window event for verification. Webhook send only
  when `VITE_TELEMETRY_WEBHOOK_URL` is set **and** consent is `granted`;
  `denied` records nothing and clears queue/id. `anonymous_id` persists
  only after consent. Consent UI itself is P2-5 (see B4).
- Wired: App (scenario/reading/saved), Home chips, TarotRitualStage
  (fan + quick-draw picks), StoryReader (verdict/share), DailyDrawView,
  SavedReadingsView (opened/shared; delete in App).

### P0-5 Fictional social proof removed
See A1. Grep-verified clean for `readers_today`, `readers_display`,
"readers today", "Most Pulled", "#1 Tonight", 人が鑑定中, 人今日占卜 in
`src/` + `index.html` (internal identifiers like `shelf_tag: 'trending'`
remain; no user-facing claim). Poster cards now show the honest category;
hero shows the mood tag. `scripts/validate-data.mjs` guards regression.

### P0-6 Verdict share-card export (EXP-007)
- `src/utils/shareCard.ts`: canvas PNG 1080×1350 — sign pair, scenario
  title, 3 card panels (roman, localized name, reversed tag, slot label),
  verdict title + one-line verdict, character name/title, brand + deep
  link (with `utm_source=share_card`). ×3 languages, CJK-aware wrapping,
  deterministic starfield, no fetched assets/fonts.
- StoryReader finale: "Save / Share Verdict Card" button (×3) beside the
  existing text-copy share. Web Share API with file when available,
  PNG download fallback; `share_card_exported` on render,
  `share_card_shared` with honest `method` (`web_share`/`download`/
  `clipboard_text`); user cancel records no share.

### P0-8 Performance
Before (baseline mirror build): one JS chunk **852.81 kB (gzip 292.13)**,
CSS 59.27 kB (gzip 11.06), all portraits eager, no dimensions.

After: initial JS = entry 90.26 + vendor-react 218.22 + vendor-motion
146.42 + shared data/ui 350.02 kB ≈ **804.9 kB raw / ≈287.9 kB gzip**
(modulepreloaded), with Daily/Saved/Ritual/Wiki/Story views code-split
into lazy chunks totaling **69.2 kB raw / ≈21.2 kB gzip** that no longer
load on first paint — net initial saving despite the new P0 features, and
vendor chunks now survive app deploys in cache. CSS 60.13 kB (gzip 11.18).
Portraits: `width=540 height=720`, lazy by default, hero eager +
`fetchPriority="high"`. Remaining big lever is B5 (tarot i18n split).
No mid-range-Android LCP measurement was possible in this environment;
budgets in DEPLOYMENT.md §9 still need a device/Lighthouse check.

---

## Verification (mirror, 2026-12-31)

- `npm install` — clean (48 packages).
- `npm run build` — passes (tsc + vite), chunk table above.
- `npx oxlint src scripts` — 0 warnings, 0 errors.
- `node scripts/validate-data.mjs` — clean: 78 tarot, 78 tarot-i18n,
  12 zodiac, 3 characters, **14 scenarios**.
- `npm run test:p0` — **10/10 checks pass**: deep-link parse (full/invalid/
  zh variants), share-URL build + round-trip, first-touch vs session
  attribution, analytics queue/attribution-merge/PII-drop/consent
  denied+granted/P2 stubs, trigger chips → real scenarios ×3 languages,
  no fictional counts in data, share-card one-liner + EN/CJK wrapping.
- `vite preview` smoke: root with deep-link query returns 200; lazy chunks
  present in `dist/assets`.
- Not verified: real-device rendering, canvas PNG visual output, Web Share
  sheet behavior, JA/zh-TW copy quality — owner review items below.

## Owner review items
1. New Year + should-i-text scenario copy ×3 (approval gate, P0-7).
2. Trigger-chip labels + new UI strings JA/zh-TW (native-quality check).
3. Seasonal shelf prominence / January retirement date.
4. B1/B2 product calls; B4 consent UI timing with P2-5.
5. Visual check of share-card PNG + trigger shelf on a real phone.
