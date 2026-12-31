# TarotZodiac — Long-Term Deployment Plan

> **The ultimate production site will not be hosted on GitHub.** This repository and GitHub Pages are the prototype/learning environment for finding the monetization pattern (see [`MONETIZATION_AND_TRIGGER_PLAN.md`](./MONETIZATION_AND_TRIGGER_PLAN.md)). This document defines what the production deployment needs, what can be reused, what is throwaway, and how to migrate incrementally without a big-bang rewrite.

- Status: Living document
- Created: 2026-12-31
- Review cadence: At each roadmap phase gate; before any production launch

---

## 1. Environment strategy

| Environment | Purpose | Hosting | Data | Payments |
|---|---|---|---|---|
| Local | Development | Developer machine (`npm run dev`) | Mock/localStorage | Test mode only |
| Prototype (current) | Pattern-finding experiments, content validation | GitHub Pages via GitHub Actions | Anonymous telemetry, localStorage | Prototype-grade serverless checkout only; no sensitive data |
| Staging | Pre-production verification | Production-like host, private/noindex | Seeded test data | Provider test mode |
| Production (ultimate) | Real users, real revenue | Own domain + CDN + backend (see §2) | Managed DB, backups, consent-aware analytics | Live providers, webhooks, reconciliation |

Rules:

- No production secrets, customer data, or live payment keys in this repository, ever.
- Prototype shortcuts must be labeled throwaway (code comment + entry in [`DECISIONS.md`](./DECISIONS.md)).
- Staging must mirror production routing, headers, and payment webhooks before launch.

## 2. Target production architecture

Keep it boring and managed. The product is content + funnel + payments, not a high-throughput platform.

```text
User
  │
  ▼
CDN / edge (TLS, caching, WAF, bot protection)
  ├── Static/prerendered frontend (scenario, card, compatibility SEO pages + app shell)
  └── API (serverless functions or small managed service)
        ├── Checkout session creation
        ├── Payment webhooks (idempotent)
        ├── Entitlement issuing/verification (signed tokens)
        ├── Reading/report delivery
        ├── Follow-up question handling
        └── Analytics event ingestion (or direct to analytics provider)
  │
  ├── Managed database (orders, entitlements, opt-ins, experiment assignments)
  ├── Object storage (report PDFs/images, character assets)
  ├── Email/LINE delivery provider
  └── Observability (error tracking, uptime, logs, alerts)
```

Candidate building blocks (evaluate at migration time; do not lock in during prototype):

- Frontend hosting/CDN: Cloudflare Pages, Vercel, or Netlify — must support prerendering/SSR for SEO pages, custom domain, redirects, and preview deployments.
- API: platform serverless functions (e.g. Cloudflare Workers / Vercel Functions) to stay close to the frontend and avoid operating servers.
- Database: managed Postgres (e.g. Supabase/Neon) or platform KV/D1 for entitlement-scale data; choose based on query needs (orders, cohorts, experiment assignment).
- Payments: verify current availability, fees, tax handling, and payout rules per market before choosing. Requirements: card wallets globally; LINE Pay / local methods for Taiwan; consider convenience-store/carrier options for Japan; subscription support only in Phase 2; webhook reliability; refund/chargeback tooling; receipts/invoices per market.

### Payment route research (2026-12-31)

Category acceptance is the first filter, fees second:

- **Paddle (merchant of record): not usable.** Its acceptable-use policy prohibits "digital services associated with pseudo-science, including clairvoyance, horoscopes, fortune-telling." Lemon Squeezy closed new sign-ups in Nov 2026 and winds down Mar 2027. Do not build on either.
- **Stripe: usable depending on seller location.** Stripe supports Hong Kong and Japan accounts, not Taiwan. Its restricted-business list prohibits "psychic services and fortune tellers" for Japan/Mexico/Thailand-based businesses; the category is not named for Hong Kong. Describe the product honestly as entertainment/self-reflection digital content, no outrageous claims, keep chargebacks low, and expect account review. HK pricing ~3.4% + HK$2.35, plus international-card and conversion fees; tax filing remains ours (Stripe Managed Payments adds 3.5% and needs eligible digital-product tax codes — verify category eligibility before relying on it).
- **Taiwan gateways (if seller is Taiwan-based):** ECPay / NewebPay / PAYUNi accept individual sellers (~NT$200k/30-day collection limit), domestic cards ~2.75–2.8%, plus ATM, convenience-store codes, Apple/Google Pay, LINE Pay via gateway, e-invoice. Foreign-card acceptance is limited/contract-only, which hurts EN/JA sales.
- **Japan local methods:** konbini/PayPay via Stripe require a Japan-based account (where the category is prohibited — do not use a Japan entity for this product). KOMOJU offers Japan methods without a local entity, but PayPay for digital content costs ~9–9.5%. Add Japan local methods only after JA revenue justifies it.
- **Chosen route (owner confirmed Hong Kong registration/payouts, 2026-12-31; DEC-2026-005): Stripe Hong Kong**, cards + Apple/Google Pay for all three languages first, local methods (LINE Pay, konbini/PayPay) added only if language revenue justifies a second integration. Price in TWD/JPY/USD, settle to HK bank; verify multi-currency settlement to avoid the ~2% conversion fee where possible. Note the fixed HK$2.35 fee makes low prices expensive: at NT$149 / ¥680 / $6.99, all-in fees are roughly 8–13% depending on international-card and conversion fees — another reason to push bundle average order value and to test NT$149/199, not only NT$99. Before live charges: business registration/tax position confirmed, honest product description for Stripe review, refund/terms/privacy pages live, chargeback monitoring in place.
- Analytics: privacy-respecting product analytics with event taxonomy from the plan (§8); server-side purchase events reconciled with payment webhooks.
- Email/LINE: transactional provider with unsubscribe, bounce handling, and per-locale templates.

## 3. What transfers from the prototype, what does not

### Reuse (assets)

- Content data: `src/data/` tarot/zodiac/scenario/character JSON + i18n, after schema validation (`scripts/validate-data.mjs`)
- Reading engine logic: `src/utils/readingEngine.ts` (port with tests)
- UI components and design system: `src/components/`, Tailwind theme, character art (confirm IP/licensing)
- Funnel learnings: trigger map, pricing results, experiment log — the real output of this repo

### Rebuild for production (do not lift-and-shift blindly)

- Routing/SEO: prerendered scenario/card/compatibility pages, sitemap, hreflang for EN/JA/zh-TW, canonical URLs, Open Graph cards per scenario
- Entitlement: server-verified signed tokens; localStorage-only unlock is throwaway
- Identity: anonymous ID → email-link entitlement → optional accounts only when repeat behavior justifies it
- Analytics: governed event taxonomy, consent handling, server-side purchase reconciliation
- Content operations: versioned content releases, preview, rollback; the daily self-reasoning pipeline needs human review gates before production content changes

### Throwaway (prototype only)

- GitHub Pages deployment workflow as the production path
- GitHub Issues as the feedback/telemetry pipeline (keep for prototype; replace with proper ingestion + support tooling)
- Any client-only price/entitlement checks
- Hardcoded reader counts or social-proof numbers (must be real or removed in production)

## 4. Migration approach — strangler fig, not big bang

Migrate slice by slice behind routing you control, with rollback at every stage:

1. **Domain + facade first.** Put the production domain/CDN in front; route 100% to the existing static build. Measure real paths, performance, and funnel from day one.
2. **New capabilities on the new stack.** Checkout, entitlement, report delivery, and analytics ingestion are built production-grade from the start; the prototype never grows its own versions beyond test-grade.
3. **SEO slices next.** Prerender scenario pages, then card pages, then compatibility pages. Redirect old URLs; monitor indexation and rankings per slice.
4. **App shell last.** Move the interactive reading experience once content, payments, and analytics are stable. Ramp traffic by percentage (1% → 10% → 25% → 75% → 100%), holding at each step to watch errors, payment success, and funnel conversion.
5. **Retire the prototype path.** GitHub Pages becomes a redirect/archive. Keep the repo history and experiment log as the record of how the pattern was found.

Every stage must be independently rollback-able in minutes (DNS/routing flip or previous deployment). If a stage cannot roll back, it is a slow big bang — redesign it.

## 5. CI/CD and release practice

- Trunk-based development; short-lived branches; pull requests with required checks.
- CI gates on every PR: type-check, lint, data validation (`validate-data.mjs`), unit tests for reading engine/pricing/entitlement, build.
- Preview deployment per PR; staging deploy on merge to main; production deploy is a deliberate promotion, not automatic on merge, until the funnel is stable.
- Database migrations: versioned, backward-compatible first (expand → migrate → contract); never destructive in the same release as code that depends on the old shape.
- Feature flags for paywall/pricing/experiment variants; kill switch for checkout and for any AI-assisted follow-up.
- Release notes per production deploy; link to experiment IDs and decision records.

## 6. Configuration and secrets

- All configuration via environment variables; see [`.env.example`](../.env.example) for the contract. Real values live in the host's secret manager / CI secrets, never in git.
- Separate keys per environment (local/staging/production) and per payment mode (test/live).
- Rotate secrets on team changes and on any suspected exposure; audit access quarterly.
- Client-exposed variables (`VITE_*`) must never contain secrets — anything shipped to the browser is public.

## 7. Data, privacy, and compliance checklist (pre-launch)

- [ ] Privacy policy + terms per locale (EN/JA/zh-TW), entertainment/self-reflection disclaimer
- [ ] Consent for analytics/marketing per market; opt-out honored end-to-end
- [ ] Data minimization: anonymous by default; no real names required; birth data optional
- [ ] Data deletion/export path; retention schedule for orders, opt-ins, support mail
- [ ] Payment compliance via provider (PCI scope kept with provider); receipts/invoices; refund policy published
- [ ] Subscription rules if Phase 2: clear renewal terms, reminders, one-tap cancel, no dark patterns
- [ ] Content guardrails: no guaranteed outcomes; no medical/legal/financial advice; vulnerability cooldowns
- [ ] Age policy and store/platform rules if a native app is ever shipped
- [ ] Backups tested by restore, not just enabled; export of orders/entitlements independent of any single vendor

## 8. Observability and operations

- Error tracking (frontend + API), uptime checks on home/scenario/checkout, payment webhook failure alerts.
- Dashboards: funnel by trigger/language, payment success/refund rate, revenue/visit, experiment guardrails.
- Alert thresholds tied to guardrails in the plan; daily guardrail check during active tests.
- Runbooks: checkout down, webhook backlog, bad content deploy, price misconfiguration, refund spike. Each runbook: detect → mitigate (flag/rollback) → communicate → postmortem into `DECISIONS.md`.
- Cost monitoring: hosting, payment fees, email/LINE, analytics, AI follow-up if any. Unit cost per completed reading and per payer reviewed monthly.

## 9. Performance and SEO requirements

- Mobile-first budgets: fast LCP on mid-range Android over 4G; image compression (character portraits already targeted <120 KB); lazy-load below-fold media.
- Prerendered SEO pages with unique titles/descriptions per scenario/card/compatibility × locale; hreflang; sitemap; structured data where appropriate.
- Share cards: server-generated Open Graph images per scenario/verdict type.
- Accessibility: tap targets, contrast in dark theme, reduced-motion respect for card animations, screen-reader labels for ritual steps.

## 10. Launch gates (prototype → production)

Do not migrate for vanity. Migrate when at least one is true:

- [ ] Willingness to pay validated (Phase 1 gate in the plan) and prototype checkout/entitlement is the bottleneck
- [ ] SEO/share traffic is material and client-rendering is measurably limiting indexation or conversion
- [ ] Repeat purchase/subscription requires durable identity and entitlement
- [ ] Support/refund volume requires real order management

And all of these are ready:

- [ ] Staging mirrors production; payment test-mode end-to-end passes, including refunds and webhook retries
- [ ] Privacy/terms/refund pages live in 3 locales
- [ ] Analytics reconciles with payment records on test orders
- [ ] Rollback rehearsed; backups restored in a drill
- [ ] Guardrail alerts firing to a human who can act

## 11. Repository hygiene for the long term

- `docs/` holds plan, deployment, experiments, decisions — updated in the same commit as the work they describe.
- Content data changes go through validation + review; automated content evolution proposes, humans dispose, for production.
- Dependencies: lockfile committed; monthly update window; no unmaintained critical dependencies without an exit note.
- License/IP inventory for art, fonts, copy, and data sources kept with the repo.
