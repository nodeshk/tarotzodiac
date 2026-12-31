# TarotZodiac — Experiment Log

> Purpose: this project exists to find the monetization pattern. This log is the evidence record. Every experiment is written down **before** launch (hypothesis, primary metric, guardrails, sample/duration, decision rule) and completed after, including null results. Never silently edit a running experiment's hypothesis, metric, or stop rule; if a bug forces a change, stop, log it, and restart with fresh traffic.

Rules (from [`MONETIZATION_AND_TRIGGER_PLAN.md`](./MONETIZATION_AND_TRIGGER_PLAN.md) §6/§9):

- One variable at a time; variants run concurrently, never week-vs-week.
- New users only for pricing tests; sticky assignment; existing payers keep their price.
- Primary metric for pricing = revenue per visitor / per completed reading, not conversion rate.
- Guardrails always: refund rate, complaint rate, feedback mix, payment success, performance.
- Exclude internal/test traffic. Segment results by language, trigger, scenario, and source.

---

## Experiment template (copy for each test)

```markdown
### EXP-YYYY-NNN — Short name

- Status: planned | running | completed | stopped
- Owner:
- Dates: start → planned end (actual end)
- Market/locale:
- Surface: (home / scenario / story / paywall / checkout / email…)

**Hypothesis:** If we change X, then primary metric Y will move by Z, because …
**Primary metric:**
**Guardrail metrics:**
**Variants:** A (control) … / B … (assignment: new users, sticky, % split)
**Sample / duration / stop rule:** (pre-registered; minimum purchases or completions per arm)
**Decision rule:** Ship if … / Kill if … / Iterate if …

**Result:** (fill after; include segment breakdowns and guardrails)
**Decision:** ship | kill | iterate — and link to DECISIONS.md entry if material
**Learnings:** What this taught us about the pattern, even if null.
```

---

## Backlog (priority order)

| ID | Experiment | Primary metric | Notes |
|---|---|---|---|
| EXP-001 | Trigger chips on home vs current shelves | Scenario start rate | Highest-impact UX test |
| EXP-002 | Paywall after verdict vs after feedback reaction | Revenue / completed reading | Watch feedback volume guardrail |
| EXP-003 | Price NT$99 vs NT$149 vs NT$199 (zh-TW, new users) | Revenue / completed reading | Wide gaps; refunds as guardrail |
| EXP-004 | Locked-slide titles: feelings-first vs timing-first | Paywall → purchase rate | Copy only, price fixed |
| EXP-005 | Character-led paywall copy vs neutral copy | Revenue / completed reading | Per-character segment |
| EXP-006 | Bundle at checkout vs post-purchase upsell | Average order value | Watch checkout completion guardrail |
| EXP-007 | Verdict share-card design A/B | Share/save rate | Compatibility vs ex segments separately |
| EXP-008 | Weekly check-in offer timing (Day 3 vs Day 7) | 30-day repeat purchase | Vulnerability guardrail: same-question repeats |

## Registered experiments (pre-launch)

### EXP-001 — Trigger chips on home vs current shelves

- Status: planned (implemented 2026-12-31, awaiting traffic; no A/B split
  yet — chips ship to everyone, so read as before/after with the caveats in
  the decision rule, or add sticky assignment before judging)
- Owner: Muse (build) / owner (launch call)
- Dates: registered 2026-12-31 → first readout after ≥1,000 home visits or
  2 full weeks of video traffic, whichever is later
- Market/locale: EN / JA / zh-TW, segmented, never pooled blindly
- Surface: home (first shelf: "What happened tonight?")

**Hypothesis:** If the first home shelf is six trigger chips (silence / ex /
no label / mixed signals / secret crush / should I text) deep-linking to one
scenario each, then scenario start rate (home visit → `reading_started`)
will rise by ≥20% relative vs the category-shelf home, because visitors
arrive with a moment, not a category (plan §4).
**Primary metric:** scenario start rate per home visit, by language and
trigger (`trigger_chip_clicked` → `reading_started` / home visits).
**Guardrail metrics:** reading completion rate, verdict share/save rate,
feedback mix (Hit home / Clear insight / Too vague), page performance.
**Variants:** A (control) category shelves only / B trigger chips first.
Assignment: not yet split — see Status. Do not claim causality from
before/after alone; seasonality (January peak) confounds it.
**Sample / duration / stop rule:** ≥1,000 home visits per language or
2 weeks; stop early only on guardrail breach (completion −10pts or worse).
**Decision rule:** Ship/keep if start rate +≥20% relative with completion
not worse than −5pts; iterate chip wording/order if clicks concentrate
(>60% on one chip) without completion; kill/reorder if start rate is flat
and hero/shelf starts cannibalize with lower completion.

**Result:** _pending traffic_
**Decision:** _pending_
**Learnings:** _pending_

### EXP-007 — Verdict share-card design (image export)

- Status: planned (implemented 2026-12-31: 1080×1350 PNG, sign pair +
  3 cards + one-line verdict + character + deep link, ×3 languages;
  design A only — B variant not built)
- Owner: Muse (build) / owner (launch call)
- Dates: registered 2026-12-31 → readout after ≥500 verdict views per
  language or 2 full weeks, whichever is later
- Market/locale: EN / JA / zh-TW, segmented; compatibility vs ex segments
  reported separately (plan §7: compatibility shares most, ex converts most)
- Surface: StoryReader finale (verdict slide)

**Hypothesis:** If the verdict offers a postable image card (not only
copy-text), then share/save rate per verdict view will reach ≥3% (plan §9
gate) and share-card deep links (`utm_source=share_card`) will produce
measurable return visits, because the card is understandable without
context.
**Primary metric:** (`share_card_shared` + downloads) / `verdict_viewed`,
by language and scenario category.
**Guardrail metrics:** feedback mix, completion rate, same-question repeat
rate within 24h, export error rate.
**Variants:** A image card + text copy (current) / B text copy only
(pre-P0 baseline, historical). A true concurrent A/B needs assignment
plumbing; until then treat as before/after.
**Sample / duration / stop rule:** ≥500 verdict views per language;
stop/redesign if share/save <3% after adequate sample (plan §9).
**Decision rule:** Keep + iterate design if ≥3%; redesign card (layout,
verdict line, sign-pair prominence) before any paid acquisition if <3%;
test 1080×1920 story format as variant B if saves dominate shares.

**Result:** _pending traffic_
**Decision:** _pending_
**Learnings:** _pending_

## Completed experiments

_None completed yet. EXP-001 and EXP-007 are registered above (implemented 2026-12-31, awaiting traffic)._
