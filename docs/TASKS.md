# TarotZodiac — Prioritized Master Task List

> Owner instruction (2026-12-31): Muse prioritizes all tasks across **site, video, artwork, and code**, and runs them itself once the owner gives approval. This file is the single ordered backlog. Work top-down within each priority; do not start a lower priority while a higher one is blocked on Muse (owner-blocked items are marked).
>
> Aim reminder: find the monetization pattern on GitHub Pages; ultimate site elsewhere. See [`MONETIZATION_AND_TRIGGER_PLAN.md`](./MONETIZATION_AND_TRIGGER_PLAN.md), [`DEPLOYMENT.md`](./DEPLOYMENT.md), [`DECISIONS.md`](./DECISIONS.md), [`EXPERIMENTS.md`](./EXPERIMENTS.md).

- Status: P0+P1 approved by owner 2026-12-31 ("run P0+P1 yourself"). P0 implemented 2026-12-31 — see [`AUDIT_P0.md`](./AUDIT_P0.md). P1 delivered 2026-12-31 in Muse workspace `tarotzodiac-p1/` (hook bank 90, keyword research, 30 videos, artwork pack, social kit, calendar) pending owner approval before posting/use. Summary: `tarotzodiac-p0p1-report.md`. Not committed/pushed/posted (approval gates).
- Updated: 2026-12-31
- Legend: **[M]** Muse runs it · **[O]** owner action/approval · **[M→O]** Muse prepares, owner approves

---

## Execution protocol

1. Owner approves a priority block (or the whole list). Muse then executes in order without asking per task.
2. Muse stops and asks only at approval gates: spending money, posting publicly, committing/pushing, live payments, account creation, or a decision the plan does not cover.
3. Each task ends with verification (build passes, file exists, video inspected, metrics event fires) and a short report in chat.
4. Experiments follow `EXPERIMENTS.md`: hypothesis/metric/guardrails recorded before launch.
5. Decisions made during execution are appended to `DECISIONS.md` in the same change.
6. Weekly: funnel + video retention review; reprioritize this list by evidence, not preference.

---

## P0 — Make the funnel measurable and enterable (site + code)

Goal: a visitor from a video lands on the right scenario, completes a reading, and every step is measured. No payment yet.

| # | Task | Owner | Done when |
|---|---|---|---|
| P0-1 | Audit current app end-to-end (run locally, walk every view/language, list bugs) | [M] | ✅ Done 2026-12-31 — bug list + fixes in [`AUDIT_P0.md`](./AUDIT_P0.md) (A1–A7 fixed, B1–B7 open) |
| P0-2 | Trigger-chip home shelf: "What happened tonight?" (silence / ex / no label / mixed signals / secret crush / should I text) × 3 languages | [M] | ✅ Done 2026-12-31 — chips deep-link to scenarios (incl. new `should-i-text-first`); EXP-001 registered |
| P0-3 | Scenario deep links + UTM capture (`?scenario=&lang=&utm_*`), redirect-safe paths | [M] | ✅ Done 2026-12-31 — video link template in [`AUDIT_P0.md`](./AUDIT_P0.md); first-touch + session UTM stored |
| P0-4 | Analytics event taxonomy implemented (reading_started → purchase_completed), segmented by language/trigger/scenario/character/source | [M] | ✅ Done 2026-12-31 — typed events wired + `npm run test:p0` verified; consent UI pending P2-5 (local-queue default) |
| P0-5 | Remove/replace fictional social proof (`readers_today` etc.) with honest or no numbers | [M→O] | ✅ Done 2026-12-31 — removed from data/UI, grep-verified, validator guards regression |
| P0-6 | Verdict share-card image export (sign pair, cards, one-line verdict, character, link) | [M] | ✅ Done 2026-12-31 — 1080×1350 PNG ×3 languages, Web Share + download; EXP-007 registered; visual check pending owner |
| P0-7 | New Year seasonal scenario + landing (January peak is now) × 3 languages | [M→O] | 🟡 Implemented 2026-12-31 (`new-year-love-forecast`, seasonal shelf) — **owner copy approval pending** |
| P0-8 | Performance pass: mobile LCP, image sizes, lazy loading | [M] | 🟡 Done in code 2026-12-31 (lazy views/images, vendor split; before/after in AUDIT_P0.md) — device/Lighthouse budget check still open |

## P1 — Content engine (video + artwork + copy)

Goal: equal three-language traffic supply. Muse drafts/produces, owner approves/posts.

| # | Task | Owner | Done when |
|---|---|---|---|
| P1-1 | Hook bank: 30 hooks per language across ex / silence / situationship / secret crush / compatibility / calendar | [M→O] | Hook bank doc approved |
| P1-2 | Video batch 1: 10 videos/language (10s pick-a-card + sign-specific + character verdict), original edit per language | [M→O] | 30 videos delivered with captions, hooks, deep links |
| P1-3 | Character artwork consistency pack: Vespera/Kael/Sora reference sheets, expressions, poses for site + video + share cards | [M→O] | Reference pack approved; IP/licensing noted |
| P1-4 | Tarot card artwork audit: 78 cards visual consistency, card back, fan/ritual assets | [M→O] | Audit + regenerated assets where inconsistent |
| P1-5 | Zodiac artwork: 12 sign icons/glyphs, element visuals, compatibility pair visuals | [M→O] | Asset set in repo, used in Wiki/share card |
| P1-6 | Social profile kit: avatars, banners, bio copy × 3 languages, link-in-bio structure | [M→O] | Kit delivered; owner creates/owns accounts [O] |
| P1-7 | Posting calendar + 48h retention readout template (skip rate, completion, saves, sends) | [M] | Calendar + readout logged per video |
| P1-8 | Keyword/hook research EN/JA/zh-TW (search + social) feeding hook bank and SEO pages | [M] | Keyword doc with scenario mapping |

## P2 — Paid layer (code + content + payments)

Goal: first revenue. Starts only after P0 measurement works; live charges only after owner approval + Stripe HK setup.

| # | Task | Owner | Done when |
|---|---|---|---|
| P2-1 | Paid deep-reading content: top 3 scenarios × 3 languages × 4–6 slides + follow-up branches | [M→O] | Owner approved all copy (DEC-2026-006) |
| P2-2 | Locked-slide data model + paywall UI in StoryReader (after verdict, plain one-time price) | [M] | Paywall renders × 3 languages/prices; EXP-002/004 ready |
| P2-3 | Serverless checkout + Stripe HK webhook + signed entitlement + saved paid report | [M] | Test-mode purchase unlocks; refund revokes; idempotent webhook |
| P2-4 | Bundle/upsell (compatibility map + 30-day forecast) + repeat check-in offer | [M] | EXP-006/008 recorded; AOV tracked |
| P2-5 | Trust pages × 3 languages: terms, privacy, refund policy, entertainment disclaimer, contact | [M→O] | Pages live; linked from paywall/footer |
| P2-6 | Stripe HK account setup, business registration/tax confirmation, multi-currency settlement check | [O] | Live keys in secret manager only; test payout received |
| P2-7 | Pricing test NT$99/149/199 (and ¥/$ equivalents), revenue/completed-reading primary metric | [M] | EXP-003 readout + decision logged |
| P2-8 | Funnel dashboard by trigger/language + weekly review ritual | [M] | Dashboard live; first weekly review delivered |

## P3 — Retention and repeat revenue

| # | Task | Owner | Done when |
|---|---|---|---|
| P3-1 | Daily draw upgrade: sign-specific love note × 3 languages, streak/save prompts | [M] | Day-1/Day-7 return measured by language |
| P3-2 | Email/LINE opt-in after completed reading + daily card delivery | [M→O] | Opt-in rate + unsubscribe working; consent recorded |
| P3-3 | Remaining 9 scenarios paid content × 3 languages; new `should-i-text-first` scenario | [M→O] | All scenarios have paid layer |
| P3-4 | Seasonal campaign system (Valentine's, retrograde, eclipse, Lunar New Year, Halloween) | [M→O] | Campaign calendar + assets 2–3 weeks ahead |
| P3-5 | Video batch 2+: winners get 20–35s variants; kill/re-hook by retention data | [M→O] | Variant log shows decisions per format |
| P3-6 | Subscription test "Midnight Circle" — only if purchase ≥2% and Day-7 ≥8% | [M→O] | Gate checked; test recorded or deferred with reason |

## P4 — Production migration (only when a launch gate fires)

| # | Task | Owner | Done when |
|---|---|---|---|
| P4-1 | Domain selection/purchase + DNS/CDN facade in front of current build | [M→O] | Domain live, rollback rehearsed |
| P4-2 | Prerendered SEO pages: scenario/card/compatibility × 3 languages, hreflang, sitemap, OG cards | [M] | Pages indexed; rankings tracked |
| P4-3 | Production backend: orders/entitlements DB, backups/restore drill, observability/alerts | [M] | DEPLOYMENT.md launch gates all checked |
| P4-4 | Traffic ramp 1%→100% with guardrail holds; GitHub Pages becomes redirect/archive | [M→O] | Migration retro in DECISIONS.md |
| P4-5 | Human-reader referral pilot; digital goods (wallpapers/reports); merch only if character fans exist | [M→O] | Pilot revenue/commission measured |

---

## Artwork inventory (current state, 2026-12-31)

- Characters: `public/images/characters/vespera.jpg`, `kael.jpg`, `sora.jpg` (single portrait each; no expression/pose pack yet → P1-3)
- Icons/favicon: `public/favicon.svg`, `public/icons.svg`
- Tarot card visuals: rendered in code (`TarotCardVisual.tsx`); no 78-card art set yet → P1-4
- Zodiac visuals: data-driven (`zodiac.json`, `ZodiacBottomSheet.tsx`); no dedicated sign art set yet → P1-5
- Video: first 10s pick-a-card test cut produced 2026-12-31 (EN); JA/zh-TW versions pending → P1-2

## Approval gates (Muse always asks first)

- Spending money (domain, hosting, ads, native-speaker checks, tools)
- Posting publicly or creating accounts in owner's name
- Committing/pushing to GitHub
- Enabling live payments or changing prices live
- Any decision not covered by the plan/decisions docs
