# TarotZodiac — Midnight Arcana

A mobile-first, dark-mode webtoon-inspired static web application combining **78-card Tarot spreads** and **Zodiac elemental synergy** around relationship and emotional dilemmas.

## Architecture & Tech Stack
- **Vite + React + TypeScript + Tailwind CSS v4** (configured with relative `base: './'` for static GitHub Pages deployment)
- **Framer Motion** for 3D Y-axis tarot card flips, bottom-sheet drawers, animated deck shuffling, and tap-to-advance visual-novel story slides
- **Structured Content Layer (`/src/data/`)**:
  - `scenarios.json` — 12 emotional/relationship dilemma hooks across `Reunion / Ex`, `Secret Feelings`, `Situationship`, and `Compatibility`
  - `characters.json` — 3 mystical guide personas (`Lady Vespera`, `Kael`, `Sora`) with webtoon portraits, bespoke SVG/CSS portrait fallbacks, and distinct speaking voices
  - `tarot.json` — Complete 78-card deck (22 Major Arcana + 56 Minor Arcana) with upright/reversed love guidance and spoken visual-novel dialogue
  - `zodiac.json` — All 12 signs with element, modality, and emotional blindspots

## Workflows
- **Daily Self-Reasoning Audit**: `.agent/workflows/daily-self-reasoning.md`
- **GitHub Pages CI/CD**: `.github/workflows/deploy.yml`

## Local Development
```bash
npm install
npm run dev
npm run build
```
