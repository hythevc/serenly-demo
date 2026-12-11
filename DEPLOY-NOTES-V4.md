# Serenly demo v4 — deploy notes (11 Dec 2026)

Built by Muse (subagent) from the token-bound Figma design. v3 is preserved
untouched at `~/workspace/dating-demo-site-v3-backup/`. **Not deployed to
Vercel by this pass** — deploy is a separate step run by the parent agent.

## What v4 is

The coded rebuild of the marketing site + in-browser app demo from:
`serenly-parity-rebuild-2026-12-11.md` (frame geometry) and
`serenly-figma-phase-2-2026-12-11.md` (tokens, photography, variants, motion
format) for Figma file `ZaeJ6qxx3kOZCwesTXp8bQ`.

## Files

| File | Bytes | Notes |
|---|---|---|
| `index.html` | ~40,000 | Landing + all phone screens incl. 06b/06c/07b variants |
| `styles.css` | ~46,700 | Token-driven (see below) |
| `app.js` | ~58,300 | v3 interaction logic retained; v4 changes listed below |
| `assets/img/*.jpg` (18) | 35–210 KB each | Self-hosted photography (F2) |
| `assets/fonts/*` (9 woff2 + fonts.css) | 48–82 KB each | Self-hosted Fraunces + Inter, latin subsets (F2) |

## Tokens — single source of truth

`styles.css :root` mirrors the Figma variable collections bound in phase 2,
by name: **Serenly / Color** (26: brand/plum `#5C2447`, plum-mid `#7C2D5E`,
purple `#7434C8` + purple-variant `#7433C8`, surface/blush `#FAF5F1` and the
blush/card/field/tint surfaces in use, ink primary `#211712` / secondary /
muted `#8A766C` / faint, line default/soft/strong/purple, base white, on-dark,
and the five action accents), **Serenly / Type** (14 steps, display 56 →
micro-sm 10.5), **Serenly / Radius** (7: button 27, sheet 26, card 20,
card-sm 18, chip 15, input 13, bar 3.5). No brand literal appears outside
`:root`. Caveat: the phase-2 record publishes counts and the anchor values,
not all 47 literal values; the unlisted steps (e.g. ink/faint, line/strong,
amber-light, intermediate type steps) were carried from the frames' own
literals as coded in v3, mapped to the record's token names. If the Figma
file's variable definitions are exported later, diff them against `:root`.

## Stack applied (Jaime's mandatory list)

- **Figma tokens** — as above; frame geometry from the parity record
  (discovery discs 56px/glyphs 24px, quiz question 30px + uniform 326×60
  options, match pair 140px/−48px overlap, headline 44px, % 56px).
- **shadcn patterns** (mega-shadcn-ui rules, adapted to vanilla code):
  semantic token names only, no raw colour outside `:root`; option sets as
  toggle/radio groups (league chips `aria-pressed`, quiz options
  `role=radio` in a `radiogroup`, plan cards `role=radio` +
  `aria-checked` in a `radiogroup`); form grouping via `FieldSet`/`legend`
  (verification consent); validation state via `aria-invalid` on the code
  boxes in the error state; Sheet pattern for the paywall (backdrop +
  sliding panel, no manual z-index games beyond the component's own stack).
- **60fps-format motion specs** — every animated moment implements its
  Figma panel: quiz reward (bar sweep spring response .48 ζ1.0, delta chip
  rise 8pt/160ms, hold 900ms, out 240ms, accuracy count-up 450ms easeOut,
  question slide 280ms `cubic-bezier(.32,.72,0,1)`); discovery drag (1:1
  tracking, tilt = dx/18 clamped ±10°, rubber-band 0.35 past 140pt, fling
  inherits velocity, spring-home); match celebration (portraits spring
  response .53 ζ0.93, % count-up 700ms, evidence stagger 70ms, watch-out
  last, CTA breathes once — **no confetti**, restraint per spec); paywall
  sheet (spring response .47 ζ1.0, cards stagger 40ms/12px, Plan Picker
  sliding ring with squash, CTA cross-fade, no rolling numbers). Spring
  numbers remain the file's labelled recommendations (60fps MCP not yet
  connected). `prefers-reduced-motion` collapses all of it.
- **emilkowalski principles** — respond on pointer-down (quiz options),
  springs start from the current on-screen value and inherit velocity
  (drag + trait bars), no animation on release-only.
- **taste skill + impeccable (craft floor) as QA passes** — applied in the
  screenshot loop: real photography everywhere (no gradient stand-ins),
  authored SVG icons in one stroke system instead of unicode glyphs on the
  action row, `:focus-visible` rings and `::selection` from the palette,
  contrast check on the match watch-out (found and fixed — see below).
- **Airbnb DESIGN reference** — landing register: photography-led hero with
  the product UI as the visual, pill geometry, generous whitespace, deep-plum
  Luxe-adjacent accent; Serenly tokens replace Airbnb's throughout.
- **UI Moments (MIT)** — spring/rubber-band/drag-arbitration engine, Like
  Burst, Code Shake, Plan Picker, retained from v3 with attribution in code.

## e2e findings — all three closed

- **F1 (CRITICAL) — photo stage unreachable. FIXED.** `quizAdvance()` now
  routes quiz completion to `#screen-photos`; the grid's Continue (3+ rule)
  routes to the finale. Evidence: scripted browser run — after the 6th quiz
  answer the photos screen is visible (driver log "F1: photos screen reached
  after quiz"), Continue disabled at 0–2 photos, enabled at 3, finale after
  Continue. **Suite impact:** the e2e helpers `toFinale`/`toChat` in
  `~/workspace/serenly-e2e/tests/serenly.e2e.ts` still expect the finale
  immediately after the quiz; they need a photos step (click 3 tiles +
  `#photosNext`) before the finale wait. Test 6 itself now passes by
  construction.
- **F2 (MEDIUM) — third-party subresources. FIXED.** All 18 photos and both
  fonts are self-hosted under `assets/`. Evidence: `grep` for `http(s)://`
  across `index.html`/`styles.css`/`app.js` returns only the two SVG XML
  namespace identifiers (not network fetches); the full flow was
  screenshotted against a local server with all imagery and both typefaces
  rendering.
- **F3 (LOW) — code error self-erased after ~650ms. FIXED.** The 000000
  error now persists: digits, red boxes, `aria-invalid` and the message stay
  until the user edits a digit, presses Backspace, or resends. Evidence:
  screenshot taken 1.5s after submit (past the old erase window) shows
  `000000`, the `is-error` class and "That code doesn't match…" still on
  screen; editing then clears it and a valid code proceeds. Two robustness
  fixes came with it: Backspace is handled manually (deterministic in every
  browser — headless Chromium silently swallowed native deletion on a
  programmatically filled `maxlength=1` box), and focusing a box selects its
  digit so typing replaces instead of being swallowed.

## Flows in the demo (all screens)

Splash → phone → code (entering / **persistent error** / success) → quiz
(trait bars, accuracy, delta chips, reward moment) → **photos (3+ rule,
coaching states, praise at 6 — tiles now fill with the real set)** →
first-match finale (Maya 94%) → discovery (drag with rubber-band + velocity
fling, prompt likes, league lens incl. **Foodies**, four rotating profiles:
Maya 06, Elena 06b, Sofia 06c, Jonas) → profile (data-driven; Maya's
verified work/education cards; **Sofia's grid shows exactly her 3 sourced
photos with the honest "3 of 6" note — nothing invented**) → Daily Most
Compatible (**Elena**, per phase 2 frame 13) → match (07 Maya; **07b Daniel
& Sofia** when Sofia is liked — 91%, 178 shared questions, traits 91/86/83,
"Both in Foodies", CTA "Ask Sofia about the market crawl", and the
watch-out reading exactly **"Watch-out: she books; he wings it."**) →
verification (consent radios, deferrable, chat locked until verified) →
chat (unique-first-message rule blocks "hey") → paywall sheet (GBP, Annual
ring selected, cancel/restore furniture). Landing: hero, new sunset-couple
photo band (photo-1494774157365) with the testimonial, how it works,
explained match, leagues incl. Foodies + Runners London chapter, GBP
pricing, FAQ.

## Screenshot-compare loop — deltas found and fixed

Method: local server + Playwright Chromium, 14 screenshots across two full
runs plus targeted re-shoots, compared against the frame geometry/copy in
the two design records.

| # | Delta (round A) | Fix |
|---|---|---|
| 1 | Match screen showed a **third circle** — the Jonas initial disc leaked beside the photo pair (`.mp-letter{display:flex}` defeats `[hidden]`) | `.match-portraits [hidden]{display:none}` |
| 2 | Match **watch-out invisible** — v3's light-on-light override (near-white on the light why-card) | Override removed; standard plum-tint treatment (impeccable contrast check) |
| 3 | Paywall **badge collided with the Annual radio** | Badge now straddles the card's top border at left (Figma 10), radio clear, `z-index` above the ring |
| 4 | Verified badge in nameplates rendered as a circle with **"Verified" text spilling out** (22px variant + long text) | Nameplate badges carry the check only (as in Figma); `overflow:hidden` + `flex:none` on the variant |
| 5 | Page **auto-scrolled past the hero on load** (v3 `showScreen` behaviour) | First activation never scrolls; the hero is the first thing seen |
| 6 | Code-error recovery was **untypeable** in headless Chromium (see F3) | Manual Backspace handling + select-on-focus |

Round C (final) screenshots confirm all six closed; full-flow scripted
regression (deferral keeps chat locked, "hey" blocked with zero user
bubbles, opener chip sends and the reply lands, daily = Elena, Sofia
profile = 3 photos) passes with **zero page errors**.

## Fidelity grade — severe, lowest honest number

**8/10 against the Figma file.** The coded screens now sit at the frames'
geometry, tokens, photography and copy, with the three e2e defects closed
and every thesis screen screenshot-verified. It does not go higher because:

1. **Motion is implemented, not measured.** The springs are the spec
   panels' labelled recommendations converted to the web spring engine;
   nothing was tuned on a device or against 60fps shots (MCP unconnected —
   the same cap the Figma passes carry).
2. **Token values are reconstructed, not exported** (see Tokens caveat).
   Geometry and anchor colours are record-exact; intermediate steps are
   frame literals carried from v3.
3. **Sofia's set is honestly incomplete** (3 of 6) — a sourcing cap from
   the design record, reproduced faithfully rather than faked.
4. **Quiz state coverage** is still the one designed question type
   (multi-select/scale/free-text remain undesigned in Figma — parity
   record §5.5), and the wide-track trait-bar variant the file still owes
   means quiz/finale bars use the standard track.
5. A handful of frames (06c, 13, 08, 09, 11 band swap) rest on the phase-2
   record's upload/read-back evidence rather than renders, because the
   Figma plan limit blocked their screenshots; the coded versions were
   screenshot-verified here, the Figma originals were not re-checked.

## Not done by this pass (by brief)

No Vercel deploy, no Railway/backend changes, no Figma edits. The live
demo still serves v3 until the parent deploys v4.
