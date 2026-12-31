# TarotZodiac — Decision Log (ADR-lite)

> Material product, monetization, and architecture decisions, recorded when they are made. Format: context → decision → consequences. Update this file in the same commit as the work a decision affects. Superseded decisions stay in the log with a pointer to the replacement; history is evidence.

## Template

```markdown
### DEC-YYYY-NNN — Title
- Date:
- Status: proposed | accepted | superseded by DEC-…
- Context: What forced a choice; what evidence we had.
- Decision: What we chose, and what we explicitly did not choose.
- Consequences: What gets easier, what gets harder, what is throwaway, when to revisit.
```

---

### DEC-2026-001 — GitHub is the prototype; production will not be hosted on GitHub

- Date: 2026-12-31
- Status: accepted
- Context: The project's aim is to find the pattern and way to monetize tarot/zodiac relationship readings. GitHub Pages is free and fast for experiments but cannot securely verify payments/entitlements, prerender SEO pages properly, or run a backend.
- Decision: Treat this repository and GitHub Pages as the prototype/learning environment. The ultimate production site will run on its own domain with CDN, backend API, managed database, payment providers, and consent-aware analytics, migrated incrementally (strangler fig) per [`DEPLOYMENT.md`](./DEPLOYMENT.md).
- Consequences: Prototype shortcuts are allowed only when labeled throwaway. Content data, reading engine, UI, and experiment learnings are the assets that transfer. Do not invest in production polish (accounts, native app, complex infra) until willingness-to-pay gates pass.

### DEC-2026-002 — Monetize triggers, not tarot in general

- Date: 2026-12-31
- Status: accepted
- Context: Market research (2026-12-31) shows generic tarot/horoscope categories are crowded and revenue-concentrated; pure tarot apps monetize weakly; relationship triggers (ex, silence, situationship, secret feelings) drive social content performance and paid questions.
- Decision: Position as a trilingual, character-led, shareable relationship reading organized by trigger moment. Free verdict + paid deep layer (hidden feelings, timing, next action, guidance). One-time payment first; subscription only after repeat behavior is proven.
- Consequences: Home/landing/content are organized by trigger, not category. Pricing tests use revenue per completed reading as primary metric. Ethical guardrails (no hidden renewal, no same-question re-ask upsell within 24h) are product requirements, not marketing copy.

### DEC-2026-003 — Test all three languages equally from day one

- Date: 2026-12-31
- Status: accepted
- Context: Research recommended zh-TW first, then EN, then JA. Owner chose an unbiased market comparison instead of a sequenced rollout.
- Decision: EN, 日本語, and 繁體中文 get equal content, equal distribution effort, and equal measurement from day one. Allocation stays equal until each language reaches ≥1,000 completed readings or ≥30 purchases, whichever comes first; then effort reallocates toward the best revenue per visit.
- Consequences: Content and video production load triples versus a single-market start; statistical power per language accumulates slower; pricing/content experiments must be segmented by language and never pooled blindly. In exchange, the language decision will rest on evidence, not assumption.

### DEC-2026-004 — Muse drafts and produces short videos

- Date: 2026-12-31
- Status: accepted
- Context: Equal three-language testing requires consistent short-video production (~10 videos/language in month one). Owner assigned drafting and production to Muse.
- Decision: Muse drafts hooks/scripts and produces the videos (generated visuals, voice/captions, 9:16 edits), starting with a 10-second pick-a-card format; owner reviews/approves and posts or authorizes posting. Format rules and pipeline are in the monetization plan §7.
- Consequences: Production capacity is no longer the bottleneck; approval cadence and account access are. Each language version must be an original edit (no unchanged reposts). AI-disclosure defaults apply per platform. Video performance is judged on retention/saves/sends and downstream funnel conversion, not views alone.

### DEC-2026-005 — Payments via Stripe Hong Kong

- Date: 2026-12-31
- Status: accepted
- Context: Owner can register and receive payouts in Hong Kong and has no payment setup yet. Paddle prohibits fortune-telling; Lemon Squeezy is winding down; Stripe does not support Taiwan-based sellers and prohibits psychic/fortune-teller businesses based in Japan/Mexico/Thailand, but not Hong Kong.
- Decision: Use Stripe Hong Kong as the Phase 1 processor: cards + Apple/Google Pay, prices in TWD/JPY/USD, webhooks + signed entitlement on a serverless backend. Describe the product honestly as entertainment/self-reflection digital content. Add Taiwan/Japan local methods later only if language revenue justifies it.
- Consequences: Tax filing remains ours; verify multi-currency settlement to limit conversion fees; fixed per-transaction fee penalizes very low prices, so bundle/AOV matters. Account review and chargeback discipline are existential — no outrageous claims, clear refund policy, easy cancellation if subscriptions launch.

### DEC-2026-006 — Muse drafts all paid content, owner reviews

- Date: 2026-12-31
- Status: accepted
- Context: Paid deep-reading content (top 3 scenarios × 3 languages × 4–6 slides, plus follow-ups) does not exist yet and its quality decides refunds/repeat purchase.
- Decision: Muse drafts all paid content in EN / 日本語 / 繁體中文; owner reviews and approves before it ships. No paid content goes live unreviewed. Guardrails in the plan apply to every draft: no guaranteed outcomes, no medical/legal/financial advice, entertainment/self-reflection framing.
- Consequences: Owner review cadence is the bottleneck; batch drafts by scenario for efficient review. Native-speaker spot checks for JA/zh-TW are recommended before charging, budgeted from first revenue if needed.

### DEC-2026-007 — Stay on GitHub Pages until revenue proves out

- Date: 2026-12-31
- Status: accepted
- Context: No domain owned yet. Ultimate site will not be on GitHub (DEC-2026-001), but domain/hosting spend before validation is optional.
- Decision: Stay on GitHub Pages during pattern-finding. Buy a domain and migrate per `DEPLOYMENT.md` when a launch gate fires: willingness to pay validated, SEO/share traffic material, repeat purchase needs durable identity, or Stripe review/brand trust requires it.
- Consequences: Zero hosting cost while learning; SEO and brand trust are capped meanwhile; all share/deep links must be built so they can redirect to the future domain without breaking posted video links (use consistent paths/UTMs now).

### DEC-2026-008 — Deep-link format is permanent; analytics is consent-aware and local-first

- Date: 2026-12-31
- Status: accepted
- Context: P0 shipped video deep links and the §8 analytics taxonomy. Posted video links cannot be edited later, and no consent UI exists yet (trust pages are P2-5).
- Decision: (1) The link shape `./?scenario=<id>&lang=<en|ja|zh-TW>&trigger=<id>&utm_source=&utm_medium=&utm_campaign=&utm_content=` is permanent across the GitHub Pages → production-domain move; only the origin changes, so old links keep working behind a redirect (extends DEC-2026-007). UTM attribution is stored first-touch (local, never overwritten) plus per-session. (2) Analytics events carry no PII, queue on-device by default, and leave the device only when a webhook is configured **and** consent is granted; denied consent records nothing. Paywall/purchase events are typed stubs until P2.
- Consequences: Video batch can publish links now without migration risk. Funnel data is local-only until consent UI + webhook are live, so early readouts rely on platform metrics + local queue inspection; EXP-001/007 are registered but not yet A/B-split, so early results are before/after, not causal.
