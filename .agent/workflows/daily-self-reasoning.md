---
description: Daily autonomous self-reasoning audit of /src/data/*.json to critique emotional resonance, strengthen TightSaju-style conversion hooks, and refine or expand Tarot + Zodiac scenarios.
---

# Daily Self-Reasoning & Content Optimization Workflow

Run this workflow daily (or before releasing new content drops) to keep **TarotZodiac** emotionally razor-sharp, narratively addictive, and structurally sound.

## 1. Automated Integrity & Schema Audit

1. Inspect all four structured datasets under `/src/data/`:
   - `src/data/scenarios.json`
   - `src/data/characters.json`
   - `src/data/tarot.json`
   - `src/data/zodiac.json`
2. Verify structural invariants:
   - `tarot.json` contains **strictly 78 unique cards** (`22 Major Arcana`, `14 Wands`, `14 Cups`, `14 Swords`, `14 Pentacles`) with non-empty `id`, `name`, `suit`, `element`, `upright_love`, `reversed_love`, and `story_dialogue`.
   - `zodiac.json` contains **all 12 signs** with valid `element` (`Fire | Water | Air | Earth`), `modality`, and sharp, specific `emotional_blindspot` copy.
   - `characters.json` contains distinct guide personas (`vespera`, `kael`, `sora`) whose `id` matches every `character_id` referenced in `scenarios.json`.
   - Every scenario in `scenarios.json` belongs to one of the four active categories (`Reunion / Ex`, `Secret Feelings`, `Situationship`, `Compatibility`) and defines custom `slot_prompts` for `you`, `their_hidden_emotion`, and `outcome`.

## 2. Emotional Resonance & Conversion Hook Critique

Score every scenario in `src/data/scenarios.json` on a **1–5 scale** across four TightSaju-inspired conversion dimensions:

| Dimension | Critique Question | Failure Signal |
| :--- | :--- | :--- |
| **2 A.M. Specificity** | Does the hook mirror a real intrusive thought someone Googles or texts their best friend at midnight? | Vague horoscope phrasing like *"What does love hold for you?"* |
| **Curiosity Gap** | Does the title open an unresolved emotional loop that compels an immediate tap? | Flat statements without stakes or unspoken tension. |
| **Guide Voice Fit** | Does the assigned guide (`Lady Vespera` = shadow/no-contact truth, `Kael` = timing/strategy, `Sora` = tender yearning) amplify the dilemma? | Mismatched tone between scenario mood and guide persona. |
| **Shareability Payoff** | Will the resulting 3-card verdict feel painfully accurate enough to screenshot or tap **Share Card Result**? | Generic, interchangeable slot prompts or bland card dialogue. |

Document the **bottom 2 scoring scenarios** and identify **1 emerging relationship dilemma** underrepresented in the current category mix.

## 3. Targeted Expansion & Copy Refinement

1. **Sharpen Weak Hooks:** Rewrite any scenario title, `subtitle`, `hook_question`, or `slot_prompts` scoring below `4/5` to increase emotional specificity without becoming melodramatic or cliché.
2. **Audit Card Dialogue Freshness:** Sample 6–10 cards in `src/data/tarot.json` (mixing Major & Minor Arcana). Ensure `story_dialogue` reads like a spoken webtoon line rather than an encyclopedia entry, and verify upright vs. reversed meanings create clear narrative contrast.
3. **Expand Catalog Thoughtfully:** When adding a new scenario to `src/data/scenarios.json`:
   - Pick the category with the fewest entries or highest seasonal tension (e.g., retrograde reunion waves, holiday silence, situationship milestones).
   - Assign a distinct `mood_tag` (max 2 words, uppercase), realistic `readers_today` / `readers_display`, and bespoke `slot_prompts`.
   - Verify no duplicate `id` or repetitive phrasing against existing posters.
4. **Zodiac Synergy Depth Check:** Review `src/data/zodiac.json` and `src/utils/readingEngine.ts` to ensure `emotional_blindspot` and elemental chemistry lines remain punchy, non-repetitive, and tailored to modern dating dynamics.

## 4. Verification & Ship Gate

1. Run TypeScript + production build verification:
   ```bash
   npm run build
   ```
2. Validate JSON counts and referential integrity:
   ```bash
   node -e "const t=require('./src/data/tarot.json'),z=require('./src/data/zodiac.json'),c=require('./src/data/characters.json'),s=require('./src/data/scenarios.json'); if(t.length!==78||z.length!==12||c.length<3) process.exit(1); const cid=new Set(c.map(x=>x.id)); if(s.some(x=>!cid.has(x.character_id))) process.exit(1); console.log('Audit passed:', {tarot:t.length, zodiac:z.length, characters:c.length, scenarios:s.length});"
   ```
3. Visually spot-check new/updated poster cards and story slides in the preview browser to ensure titles fit cleanly on 2:3 mobile poster cards without clipping.
4. Commit improvements with a concise changelog summarizing what hooks were refined and why.
