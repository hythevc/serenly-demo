# FIX LOG — Invented social proof removal (11 Dec 2026)

Approved by Jaime 11 Dec 2026 (investors about to receive the demo link).
Source of findings: Unslop Anything diagnosis,
`.unslop-anything/visits/2026-12-11-1642-landing.md` (social-proof items only).
Scope: surgical removal on the landing only. No restyling, no other copy touched.
Method per project AGENTS.md: anti-slop / unslop — no invented proof in product
voice; honest framing in place where a block stays.

## Removed / reframed (all in index.html)

1. Photo band testimonial (was lines 74-77)
   - Removed: blockquote “We matched on paper first. Then in person.”
   - Removed: figcaption “Maya & Tom — matched on 212 shared questions”
     (Maya is the fictional demo persona; the photo is an unrelated stock
     couple — the band read as a real success story).
   - Replaced with the product promise, labelled as illustration in the band
     itself: blockquote “Match on paper first — then meet in person.” and
     figcaption “The Serenly idea, illustrated — the couple pictured are
     models, not members.”
   - Section aria-label “A Serenly couple” → “The Serenly idea, illustrated”.
   - Same elements/classes kept, so styles.css is untouched.

2. Chapter stats (was line 528)
   - Removed in full: “1,240 members · 312 within 5 mi” (invented member
     figures in product voice). The block is closed cleanly; no replacement
     numbers.

3. Chapter card membership claim (line ~536)
   - Removed: “Maya and 38 people you've been matched with are in.”
   - Replaced with the mechanic, no invented count: “People you have been
     matched with show up here first.”
   - Card eyebrow “League chapter” → “League chapter · Example”, marking the
     card as illustrative in place.

4. Event attendance claim (line ~540)
   - Removed from the event meta: “12 going · Maya is going”.
   - Kept: “Sun 8:30 · 10 km · All paces welcome”.

## Deliberately NOT changed
- Hero stat row (2,005 questions / 47 traits / 0 “hey” openers / 100%
  verified): the product's real design claims, not invented proof. The
  diagnosis flags the stat-row pattern for the design rebuild, which is a
  separate, later pass.
- Everything inside the demo section: already framed in place as “Sample
  profiles, fictional data” (line ~138) and “Concept demo with fictional
  sample data” (demo note), plus the footer's fictional-data disclosure.
- styles.css and app.js: untouched (grep confirms no offending strings there).

## Verification
- Local grep over index.html / app.js / styles.css for every removed string:
  zero hits.
- e2e suite (~/workspace/serenly-e2e, local build at http://localhost:3000):
  first run 12/13 — the one failure was the suite's own assertion of the old
  testimonial text (tests/serenly.e2e.ts:123 expected “We matched on paper
  first”). The assertion was updated to the new honest framing (“Match on
  paper first” + “models, not members”); single test re-run passed, then the
  full suite passed 13/13 (run finished 16:51 GMT, 11 Dec 2026).
