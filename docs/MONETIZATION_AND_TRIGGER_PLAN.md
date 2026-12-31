# TarotZodiac — Monetization & Trigger-Point Product Plan

> **Project aim (read this first):** This GitHub project exists to **find the pattern and the way to monetize** tarot + zodiac relationship readings — which triggers bring users in, which readings they complete and share, what they will pay for, at what price, and how often they return.
>
> **The ultimate production site will not be hosted on GitHub.** GitHub and GitHub Pages are the prototype and learning environment only: fast, free, disposable. The long-term site will run on a proper domain with a backend for payments, entitlements, analytics, and SEO (see [`DEPLOYMENT.md`](./DEPLOYMENT.md)).
>
> Every feature built in this repo should therefore answer one question: **does it help us learn the monetization pattern faster, or is it production polish we should defer until the pattern is proven?**

- Status: Living document — update after every experiment cycle
- Created: 2026-12-31
- Owner: Project owner
- Review cadence: Weekly funnel review; monthly pivot/persevere review (see §9)

---

## Table of Contents

1. [Positioning](#1-positioning)
2. [What we are trying to learn](#2-what-we-are-trying-to-learn)
3. [Market baseline](#3-market-baseline)
4. [Trigger-point map](#4-trigger-point-map)
5. [Funnel design](#5-funnel-design)
6. [Pricing architecture](#6-pricing-architecture)
7. [Content & distribution](#7-content--distribution)
8. [Metrics framework](#8-metrics-framework)
9. [Adjustment mechanism](#9-adjustment-mechanism)
10. [Work breakdown & roadmap](#10-work-breakdown--roadmap)
11. [Risks & guardrails](#11-risks--guardrails)
12. [References](#12-references)

---

## 1. Positioning

Do not sell "tarot" or "astrology" in general. Those categories are crowded, English-dominated, and revenue-concentrated in a few incumbents (Co–Star, CHANI, The Pattern, Nebula, Sanctuary). Pure tarot apps monetize weakly on their own.

**Wedge:** a trilingual (EN / 日本語 / 繁體中文), character-led, shareable **relationship reading** for the moment someone is stuck on one person and one question, delivered as a short visual-novel story, with no account and no birth-time friction.

Audience: women 18–34 dealing with ex, situationship, or secret-feelings questions. **All three languages (EN / 日本語 / 繁體中文) are tested equally from day one** (owner decision, 2026-12-31; see DEC-2026-003). Equal means equal content, equal distribution effort, and equal measurement per language until each language reaches a minimum sample (see §9); only then does effort reallocate toward the language with the best revenue per visit. This trades slower statistical power per language for a clean, unbiased market comparison.

Free product = emotional recognition + a complete-feeling verdict + a shareable card.
Paid product = the next layer the free verdict opens: their hidden feelings, timing, what happens next, and what the user should do.

**Ethical rule:** never charge to remove anxiety we manufactured. Charge for depth, timing, action guidance, saved reports, and repeat check-ins. No hidden renewal, no fake countdown, no "ask the same question again" upsell within 24 hours.

## 2. What we are trying to learn

Following lean-startup practice, treat the plan as hypotheses, not facts. Each experiment needs a hypothesis, a primary metric, guardrails, and a decision rule written down **before** it runs. The unit of progress is validated learning, not shipped features.

### Leap-of-faith assumptions, ranked by risk

| # | Assumption | If wrong | How we test it |
|---|---|---|---|
| A1 | Relationship triggers (ex, silence, situationship) drive completion and payment | No wedge; generic tarot economics apply | Funnel by scenario/trigger |
| A2 | Users will pay one-time for a deeper instant reading at NT$99–199 | No revenue model | Paywall test at 3 price points |
| A3 | Verdict cards get shared/saved enough to drive free traffic | Paid acquisition required, likely uneconomic | Share/save rate per completion |
| A4 | One language will clearly out-convert the others for this format | Effort spread across a weak market | Equal allocation EN/JA/zh-TW; revenue/visit by language after minimum sample |
| A5 | Daily draw + weekly check-in creates repeat purchase | One-shot business only | Day-7 return, 30-day repeat purchase |
| A6 | Character-led story beats generic card meanings | No differentiation | Completion + feedback rating vs wiki-style content |

### Growth engine hypothesis

Start with the **viral/share engine** (verdict cards, compatibility readings involving two people) plus **sticky ritual** (daily draw). Paid acquisition only becomes viable if revenue per visit sustainably exceeds acquisition cost (see §3).

## 3. Market baseline

Planning benchmarks (sources in §12; treat single figures as estimates):

- Demand is a steady habit: ~28% of US adults consult astrology/horoscopes yearly, ~46% of women 18–49, ~5% weekly. "Horoscope" is estimated at ~5M global searches/month.
- Category economics are concentrated: hundreds of astrology/fortune apps share store revenue; only a small fraction of new apps break $10K/month. Generic = near zero.
- Retention is weak: lifestyle apps retain roughly 25% Day 1 / 13% Day 7 / 5.9% Day 30; astrology Day-30 retention is lower still (~1.2% in one 2026 dataset), but early payer conversion is comparatively strong. **Monetize in the first session or first few days.**
- Conversion: freemium download-to-paid median ~2.1% by Day 35; hard paywalls ~10.7% but would kill sharing for an unknown web brand. Trial-to-paid median ~32%; longer trials convert better than 3-day trials.
- Human price anchors:
  - US online tarot readers: median ~$4.99/minute; Etsy short readings ~$10–25.
  - Taiwan: single question NT$150–300 simple, NT$400–800 deep; 30 min NT$600–1,500; online text/voice NT$300–1,000.
  - Japan: phone fortune-telling ~¥200–300/minute; apps from ~¥330/month.
- Digital impulse anchor: **NT$99–199 / ¥500–980 / $4.99–9.99** for a deep instant reading.

### Planning scenarios (assumptions, not forecasts)

| Scenario | Visits/mo | Completion | Pay rate of completers | Price | Purchases/payer | Revenue/mo | Revenue/visit |
|---|---:|---:|---:|---:|---:|---:|---:|
| Conservative | 10,000 | 35% | 1.0% | $4.99 | 1.2 | ~$210 | $0.021 |
| Base | 50,000 | 45% | 2.0% | $4.99 | 1.5 | ~$3,370 | $0.067 |
| Strong viral | 200,000 | 50% | 3.0% | $6.99 | 1.8 | ~$37,700 | $0.189 |
| Subscription base | 50,000 | 45% | 1.5% subscribe | $8.99/mo | 2.2 months retained | ~$6,675 | $0.134 |

Revenue per visit caps paid acquisition. Until it is sustainably above roughly $0.15–0.20, growth must come from short video, SEO scenario pages, and shares — not ads.

## 4. Trigger-point map

People do not open tarot because they "like tarot." They open it at a specific emotional moment, driven by uncertainty and reassurance-seeking: *"Will they come back? Is he the one? When will it happen?"*

| Trigger | User moment | Scenario | Free promise | Paid unlock |
|---|---|---|---|---|
| Silence / no contact | Story viewed, no reply, 11pm–2am | `ex-midnight-thoughts` | What they think at 2 a.m. | Will they reach out, timing, message type |
| Ex return | Breakup anniversary, ex with someone new | `will-they-come-back` | Pride vs longing verdict | Contact timing, reunion quality, text/do-not-text guidance |
| Situationship | Hot-and-cold texting, no label | `situationship-future` | Going anywhere or not | Label timing, exclusivity risk, walk-away sign |
| Mixed signals | Close, then distant | `pull-away-when-close` | Fear vs lack of feelings | Attachment pattern, how to respond without chasing |
| Secret crush | Eye contact, jealousy, coworker/friend | `secret-crush-confession` | Hidden feelings verdict | Confession trigger, timing, risk read |
| Third party | Suspicion, rival, ex still around | `who-else-in-mind` + new | Is someone else distracting them | Rival energy, loyalty read, what to watch |
| Decision | About to text/confess | NEW `should-i-text-first` | Yes / wait / don't verdict | Timing, message tone, likely reply energy |
| Compatibility | New match, dating app | Compatibility scenarios | Attraction vs long-term fit | Element clash map, communication style, flags |
| Calendar | New Year, birthday, Valentine's, retrograde, eclipse, Lunar New Year | NEW seasonal scenarios | Period forecast teaser | 30/90-day and annual love map |
| Daily ritual | Morning, commute, before sleep | `DailyDrawView` | One card + sign note | Weekly check-in on the same person |

**Home-screen implication:** first shelf = "What happened tonight?" with trigger chips — *He went silent / My ex / No label / Mixed signals / Secret crush / Should I text?* — each deep-linking to one scenario. This is the highest-impact UX change for conversion.

Calendar note: January is the peak season (New Year predictions; relationship questions dominate). Also plan for Valentine's compatibility, Mercury retrograde cycles, eclipses, Lunar New Year, and Oct/Nov Scorpio/Halloween. Publish seasonal content 2–3 weeks early.

## 5. Funnel design

1. **Entry** — one trigger, one question, one character, one card reveal in the first 2 seconds. Landing URL carries scenario + language + UTM. No account, birth time, or email before the reading.
2. **Personalization in 2 taps** — your sign, their sign (`ZodiacBottomSheet`). Optional nickname/initial for the report cover. Optional free-text question only on the paid tier.
3. **Ritual** — shuffle + 9-card fan + pick 3 (`TarotRitualStage`), under ~20 seconds, with slot progress (You / Their hidden emotion / Outcome). The ritual is the product; do not reduce it to a button.
4. **Free story** — 5–7 character-led slides (`StoryReader`), one quotable line per slide, ending in a verdict + shareable card (sign pair, cards, one-line verdict, character, link/QR). Locale-appropriate share targets (LINE / Instagram / Threads / WhatsApp).
5. **Paywall at emotional peak** — immediately after the verdict, before the feedback reaction. Locked-slide previews with visible value:
   1. Their real feelings tonight
   2. Timing — when silence breaks / when it moves
   3. What they will do next
   4. What you should do (and not do) this week
   
   Plain one-time price, trust line: *"One-time payment. No subscription. Instant unlock. Saved to your readings."*
6. **Paid delivery** — 4–6 extra slides + saved report (`SavedReadingsView`) + downloadable image/PDF + one free follow-up question within 24 hours on the same topic.
7. **Upsell after delivery** — compatibility deep map, 30-day love forecast, or bundle at checkout (~1.6x base price). Target 20–30% upsell take rate.
8. **Return loop** — daily draw, weekly "check in on them" repeat purchase after 5–7 days (energy shift framing, not re-asking), saved readings with "what changed since?", optional email/LINE opt-in only after a completed reading.

## 6. Pricing architecture

### Phase 1 — Validate willingness to pay (one-time only)

- Core deep reading: **NT$149 / ¥680 / $6.99** (test NT$99 / 149 / 199; ¥500 / 680 / 980; $4.99 / 6.99 / 9.99)
- Bundle "Complete Midnight Report": NT$299 / ¥1,480 / $12.99
- Repeat check-in: NT$99 / ¥500 / $4.99

### Phase 2 — Subscription, only after Day-7 return is proven

- "Midnight Circle": NT$249/mo or NT$1,490/yr; ¥980/mo; $8.99/mo or $54.99/yr
- Includes unlimited scenario deep readings (fair-use cap), daily sign forecast, weekly check-in, character packs, report library
- 7-day free trial, renewal reminder, one-tap cancel. **No weekly plan. No $1 trial that silently renews high.**

### Phase 3 — Scale layers

- Human-reader referral in zh-TW/JA (20–30% commission; clearly label human vs digital)
- Seasonal reports: January annual love map (NT$499–799 / ¥2,980 / $24.99), Valentine's compatibility, birthday-year, retrograde pack
- Digital goods: character wallpaper packs, printable reports; physical deck/merch only if a character develops fans
- Ads/affiliate last, only with large traffic and trust established

### Pricing experiment rules

- Primary metric is **revenue per visitor / per completed reading**, not conversion rate. A cheaper price almost always wins conversion and can still lose revenue.
- Test on new users only; sticky assignment; existing payers keep their price.
- One market at a time; wide price gaps (e.g. NT$99 vs 149 vs 199), not tiny differences.
- Pre-register sample size, duration, primary metric, and guardrails (refund rate, early cancellation, complaints, retention). Do not peek and stop early.
- Run at least 1–2 full weeks for design tests; pricing tests need longer, through refunds/renewals where applicable.
- Freeze the test once launched; if a bug forces a change, restart with fresh traffic and log it in [`EXPERIMENTS.md`](./EXPERIMENTS.md).

## 7. Content & distribution

Short video is the primary discovery engine. **Muse drafts and produces the videos** (owner decision, 2026-12-31; see DEC-2026-004): scripts/hooks, generated visuals, voice/captions, and edits. The owner reviews, approves, and posts (or authorizes posting). Rotate three formats per language, equally across EN / 日本語 / 繁體中文:

### 10-second video format (researched 2026-12-31)

- Short-form lives or dies in the first 1.5–3 seconds. The hook is visual + spoken + on-screen text firing together, one claim only, motion in frame 1, no logo opener; brand/product appears naturally within 3–5 seconds.
- Length sweet spots: Reels ~7–15s for reach, TikTok ~11–18s punchy / 24–38s storytelling, Shorts ~25–35s. A 10-second cut is therefore the reach/hook format; make 20–35s variants of winners for saves and storytelling.
- Tarot-native structure: viewer chooses first (pick a card / spot your sign), short wait/countdown, reveal with one line per card, end on a question that invites comparison ("Which one was yours?"). Choice within 2 seconds makes leaving costly.
- Judge by retention, not views: skip rate in first 3s, completion, saves and sends per reach. Find the drop-off second, name the cause, re-hook; log variants in `EXPERIMENTS.md`.
- No engagement bait ("comment 444 to claim", "share to 5 friends"), no guaranteed-outcome claims, no unchanged reposts across platforms/languages — each language version is an original edit with native hook text/voice.
- AI disclosure: stylized/webtoon animation and generic TTS generally need no label; realistic AI people/voices/scenes do (TikTok/Instagram/YouTube). Default to labeling when borderline; labeling does not limit distribution per platform statements. Re-check platform policy before each launch.
- Production pipeline: hook bank per trigger × language → script (≤25 spoken words for 10s) → generated character/card visuals → voice + burned-in captions → 9:16 edit with safe zones → owner approval → post with scenario deep link + UTM → 48h retention readout → variant log.

1. **Pick-a-card:** "He went silent. Pick 1, 2, or 3." Reveal + verdict + scenario link.
2. **Sign-specific:** "Scorpio exes this week…" / 「天蠍座前任這週…」 / 「蠍座の元恋人…」
3. **Character verdict:** Vespera/Kael/Sora delivers one brutal-but-kind line, then the card.

SEO is the compounding channel (requires prerendering on the production site; a pure client-rendered SPA underperforms):

- One indexable page per scenario × language
- 78 card-meaning pages × 3 languages (from Wiki content)
- Sign-pair compatibility pages × 3 languages
- Seasonal pages published 2–3 weeks before each calendar trigger

Share loop: the verdict card must be postable without context. Expect compatibility to share most; ex/secret-feelings to convert most. Measure both separately.

## 8. Metrics framework

### North Star

**Weekly completed relationship readings that users rate "hit home" or share/save.** It captures delivered value, leads revenue, and is hard to game. Revenue is a lagging outcome, not the North Star.

### Input metrics (move these)

- Trigger landing → scenario start rate
- Start → ritual completion rate
- Completion → verdict view rate
- Verdict → share/save rate
- Verdict → paywall view rate
- Paywall → purchase rate
- Average order value; upsell take rate
- Revenue per visit; revenue per completed reading
- Day-1 / Day-7 return; 30-day repeat purchase

### Guardrail metrics (must not regress)

- Refund rate; complaint rate; billing-confusion reports
- Feedback reaction mix (Hit home / Clear insight / Too vague)
- Page performance (mobile LCP), error rate, payment success rate
- Same-question repeat rate within 24h (vulnerability signal)

### Instrumentation rules

- Define events before building features. Object-action, past-tense, snake_case: `reading_started`, `ritual_completed`, `verdict_viewed`, `verdict_shared`, `paywall_viewed`, `checkout_started`, `purchase_completed`, `upsell_accepted`, `daily_draw_completed`, `checkin_purchased`.
- Every event carries consistent properties: `locale`, `scenario_id`, `trigger`, `character_id`, `user_sign`, `partner_sign`, `source`, `utm_*`, `experiment_id`, `variant`, `anonymous_id`, `session_id`, timestamp.
- Parameterize, don't proliferate: one event with properties, not one event per scenario.
- Keep a tracking plan as the contract; version the schema; validate instrumentation regularly — silent tracking bugs corrupt every decision.
- Segment every funnel by language, trigger, scenario, character, and source. Aggregate funnels mask segment cliffs.
- Prefer rates and cohorts over cumulative totals. Page views and total users are vanity metrics unless tied to the funnel.

## 9. Adjustment mechanism

This project is a learning loop, not a fixed roadmap. The mechanism below is how the plan changes.

### Cadence

| Cadence | Ritual | Output |
|---|---|---|
| Daily (during active tests) | Check guardrails only: errors, refunds, complaints, payment success | Stop/rollback if guardrail breached |
| Weekly | Funnel review by trigger/language; experiment readout | Keep / kill / iterate decisions logged in `EXPERIMENTS.md` |
| Monthly | Pivot-or-persevere review against leap-of-faith assumptions (§2) | Persevere, pivot one element, or stop a line of work |
| Seasonal | Calendar-trigger campaign retro (Jan, Valentine's, retrograde, Lunar New Year…) | Seasonal playbook updates |

### Experiment protocol

Every experiment is recorded in [`EXPERIMENTS.md`](./EXPERIMENTS.md) **before** launch with:

1. Hypothesis (falsifiable, with expected effect size)
2. Primary metric + guardrails
3. Variants and assignment method (new users, sticky)
4. Sample size / duration / stop date
5. Decision rule (ship / kill / iterate thresholds)
6. Result and decision, filled in after — including null results

One variable at a time. Variants run concurrently, never week-vs-week. Exclude internal/test traffic.

### Decision gates

| Signal | Adjustment |
|---|---|
| Completion < 35% | Fix ritual length / story pacing before adding content |
| Share/save < 3% of completions | Redesign verdict card before any paid acquisition |
| Purchase < 1% of completions at NT$149 | Test NT$99 + stronger locked previews; do not add subscription |
| Purchase ≥ 2% and Day-7 return ≥ 8% | Launch subscription test to repeat payers first |
| Upsell take rate < 15% | Rework bundle framing/price before new products |
| Revenue/visit ≥ $0.15 sustained | Begin small paid tests on best trigger video |
| Scenario high traffic but < 0.5% purchase and low share after 2 iterations | Demote from home shelf; reallocate content effort |
| Refund/complaint rate spikes | Pause the variant immediately; investigate billing clarity first |
| Language comparison | Keep EN/JA/zh-TW allocation equal until each language reaches ≥1,000 completed readings or ≥30 purchases, whichever first; then reallocate content/distribution effort toward best revenue/visit, keeping the others maintained |

### Pivot options (keep what is validated, change one element)

- **Trigger pivot:** ex/silence → career/money anxiety scenarios, same engine
- **Audience pivot:** zh-TW-first → EN-first or JA-first based on revenue/visit
- **Format pivot:** story reading → chat-style character reading, same content base
- **Monetization pivot:** one-time → subscription, or digital → human-reader marketplace
- **Zoom-in pivot:** one scenario/character becomes the whole product
- **Stop rule:** if A1+A2 fail after two full experiment cycles with adequate traffic, stop building features and reassess the concept itself

### Change control for this document

- Update this plan in the same commit as the decision it records.
- Log material decisions in [`DECISIONS.md`](./DECISIONS.md) (ADR-lite: context, decision, consequences).
- Never silently edit a running experiment's hypothesis, metric, or stop rule.

## 10. Work breakdown & roadmap

### Days 0–30 — Validate willingness to pay

- [ ] Trigger-chip home shelf + scenario deep links with UTM capture
- [ ] Verdict share-card image export
- [ ] Locked deep-reading data model + paywall UI in `StoryReader`
- [ ] Serverless checkout + webhook + signed entitlement (prototype-grade; see `DEPLOYMENT.md`)
- [ ] Analytics events + funnel dashboard by trigger/language
- [ ] Deep-reading content for top 3 scenarios (`ex-midnight-thoughts`, `situationship-future`, `will-they-come-back`) in all three languages equally (EN / 日本語 / 繁體中文)
- [ ] 30 short videos (10 per language): ex / silence / situationship
- Success: first 100 paid readings; measured revenue/visit by language and trigger

### Days 31–60 — Raise order value and repeat

- [ ] Compatibility deep map + 30-day forecast upsells
- [ ] Weekly check-in repeat purchase
- [ ] SEO prerender for scenario/card/compatibility pages (production site)
- [ ] Email/LINE opt-in after reading; daily card delivery
- [ ] Price and paywall A/B tests per §6/§9
- Success: upsell take rate ≥ 15%; repeat purchase ≥ 10% of payers in 30 days

### Days 61–90 — Subscription, seasonal, human layer

- [ ] Midnight Circle subscription test (repeat payers first)
- [ ] Seasonal campaign with period/annual report
- [ ] Human-reader referral pilot (zh-TW)
- [ ] Character pack / wallpaper digital-goods test
- Success: subscription conversion from repeat payers; seasonal revenue; referral commission

### Backlog (only if gates pass)

- Native app (position as relationship reflection/journaling with character IP, not generic fortune-telling)
- Birth-chart personalization tier (moon/rising) for paid depth
- Creator/white-label readings; B2B content licensing
- Additional languages based on revenue/visit evidence

## 11. Risks & guardrails

- **Trust:** label entertainment/self-reflection clearly; no guaranteed outcomes; no medical/legal/financial advice; never "he will definitely come back."
- **Vulnerability:** no same-question re-ask upsell within 24h; cooldown with grounding copy; easy refund path.
- **Billing:** plain price; one-time vs subscription unambiguous; renewal reminders; one-tap cancel. Billing dark patterns are this category's biggest legal/reputation risk.
- **Privacy:** anonymous by default; no real names required; birth data optional and minimized; clear deletion path; consent for analytics/marketing per market.
- **Platform:** web-first avoids app-store fortune-telling saturation rejection.
- **Cost:** keep content pre-written/templated; avoid unlimited AI chat (margin, safety, and compliance cost).
- **IP:** character art, card art, and copy owned/licensed before paid packs or merch.
- **Prototype debt:** anything built for GitHub Pages that cannot move to production (localStorage entitlement, client-only analytics, no prerender) must be marked as throwaway in code review and in `DECISIONS.md`.

## 12. References

Market and benchmark inputs (accessed 2026-12-31; figures are estimates with varying definitions):

- Pew Research Center (2025), US adults consulting astrology/tarot/fortune tellers; East Asia fortune-teller consultation comparison.
- Taiwan Ministry of Finance statistical bulletin (2025): fortune-telling industry sales NT$287M in 2024, shift toward astrology/tarot among young consumers.
- Yano Research Institute via industry reporting: Japan fortune-telling segments ¥99.7B in FY2023.
- RevenueCat, *State of Subscription Apps 2026*: freemium vs hard-paywall conversion, trial-to-paid, trial length.
- AppsFlyer / OneSignal retention benchmarks: lifestyle Day 1/7/30 retention.
- Stringers (2026), tarot/astrology/emotional-companion app playbook: category concentration, astrology retention vs payer conversion, billing-complaint risk.
- Competitor store listings checked Dec 2026: Co–Star, CHANI, The Pattern, Sanctuary, Nebula, Labyrinthos pricing.
- Human-reader price audits (2026): Kasamba/Purple Garden/Keen per-minute medians; Etsy reading prices; Taiwan tarot price guides; Japan phone fortune-telling rates.

Methodology references:

- Eric Ries, *The Lean Startup*: Build–Measure–Learn, validated learning, innovation accounting, pivot/persevere.
- Pricing/paywall experimentation practice: revenue-per-visitor as primary metric, new-user sticky assignment, guardrails, pre-registered sample/duration (Adapty paywall testing guidance and similar).
- Product analytics practice: North Star + input/guardrail metrics, object-action event taxonomy, tracking plan as contract, segmented funnels and cohorts (Amplitude North Star Playbook and similar).
- Migration practice: strangler-fig incremental migration — facade/routing first, migrate slice by slice, every stage rollback-able; never big-bang rewrite a working system.
