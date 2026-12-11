# Serenly — investor concept demo (v3)

Self-contained, front-end-only concept demo for Serenly (working brand name, not final): a marketing landing page plus the full interactive product flow. Everything runs in the browser with vanilla HTML/CSS/JS and fictional sample data — **no real backend is connected yet**: no accounts, no real matching, no real verification, no real messaging, no payment. Quiz scoring, matches, the verification animation, replies and plan selection are simulated client-side. Deploys as-is to any static host (Vercel, Cloudflare Pages, GitHub Pages) by serving this folder. External dependencies: Google Fonts and Unsplash images (below).

## v3 — coded from Figma, not invented

Design source of truth: Figma "Serenly — App & Web Design" (`ZaeJ6qxx3kOZCwesTXp8bQ`) after passes 1–3, per the hard rule (references → Figma → code). Records: `~/workspace/dating-design/serenly-figma-pass-2-2026-12-10.md`, `serenly-figma-pass-3-2026-12-10.md`, `segments-leagues-spec-2026-12-10.md`, `serenly-vs-leaders-gap-audit-2026-12-10.md`. Tokens: Fraunces + Inter, blush `#FAF5F1`, plum `#5C2447`, purple `#7434C8`, black pills, 16–24px radii.

Flow (12 phone screens + sheet): splash (01) → phone (02) → code with entering/error/success states (03) → quiz with delta chips + Skip (04) → photo grid with empty/partial/complete coaching states (05) → first-match finale (12) → discovery: full-bleed card, prompt scroll, league lens chips (06 + 14) → profile with league badges, LinkedIn-verified work/education, Instagram-connected marker (15) → Daily Most Compatible (13) → explained match with segment line "Both in Runners · 94% on traits" (07) → verification with scan-storage consent + "Maybe later" deferral (08) → chat with match-context header + 7-day close line (09). Paywall is a bottom sheet (10): GBP plans (Free £0 / Plus Monthly £39 / Plus Annual £24/mo billed £288/year, "Best value · Save 38%"), symmetric feature lists, cancel/restore reassurance footer. Landing (11) carries the real-photography band with testimonial, the discovery phone mock in the hero, and the Runners London chapter as its own section (16).

Leagues follow the spec: a lens, never a partition (the microcopy says so in-product); no class labels, no income display, no device segment.

## Motion — Figma spec panels, implemented

The audit's shortlist #2 (motion system) is now code, following the three Figma motion-spec panels plus the splash-entrance panel:

- **Quiz reward** (spring 170/26 family): answer responds on pointer-down; trait bars sweep from their current value on an analytic damped spring; the "+N Trait" delta chip rises 8px, fades in 160ms, holds 900ms, fades 240ms; accuracy counts up over 450ms in the same group; next question slides in 280ms `cubic-bezier(0.32, 0.72, 0, 1)`.
- **Match celebration** (140/22 portraits): real photos overlap and scale .92→1; % counts 0→94 over 700ms ease-out; evidence rows stagger 70ms; watch-out fades in last, after the bars settle; the opener CTA breathes once (1→1.03→1, 600ms). No confetti — restraint is the brand.
- **Paywall sheet** (180/28 family): sheet rises on the spring, backdrop fades 200ms, plan cards stagger 40ms with 12px travel, CTA total cross-fades on plan change, dismiss falls with the same spring.
- **Discovery card**: pointer drag with horizontal-wins arbitration against vertical scroll, rubber-band edge resistance, velocity sampled over the last 100ms; release projects position + velocity — past threshold it flings off on the spring with inherited velocity, otherwise it springs back. Buttons drive the same fling.
- **Splash entrance**: wordmark fade → promise rise → trait-bar motif sweeps staggered 80ms → CTAs last, under 900ms.
- `prefers-reduced-motion` is respected everywhere, per each spec's reduced-motion line (values jump, fades only, no travel).

### Motion reference implementations — UI Moments (MIT)

Physics and interaction patterns were adapted from [UI Moments](https://github.com/guanmo-ai/ui-moments) by guanmo-ai (MIT License), as authorised: its `gallery/originals/interaction.mjs` analytic damped spring (`springValue`), `rubberBand` edge resistance and `bindDrag` velocity/arbitration approach underpin the spring engine and card drag; "Like Burst" (heart squash-rebound + ring + sparks) drives the Like button feedback; "Code Shake" (shake keyframes, clear-on-error, staggered success pop) drives the OTP error/success states, including paste-to-fill; "Plan Picker" (selection ring that slides between cards and squashes on arrival) drives the paywall plan selection. Code was rewritten for this codebase and design system; no UI Moments files are bundled.

## Photography

The same Unsplash portraits the Figma passes placed (freely licensed): Maya — photo-1494790108377-be9c29b29330; the "you" portrait — photo-1500648767791-00dcc994a43e; landing couple band — photo-1516589178581-6cd7833ae3b2, loaded via images.unsplash.com with crop params. Jonas, the second demo profile, has no Figma photography and keeps the v2 illustrated treatment.

## Provenance (unchanged from v2)

Built from the Mobbin extraction of Tinder/Hinge/Bumble (10 Dec 2026): Hinge's editorial register as the base language, Tinder's mechanics (counters, full-bleed card, circular actions, match celebration), Bumble's common-ground overlay and Skip placement, plus Serenly's differentiators — live trait readout, explained match with evidence and a watch-out, verified-before-chat, the unique-first-message rule, leagues, and one honest GBP tier.
