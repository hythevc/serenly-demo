# Mobile fix log — 11 Dec 2026

Fixes for the 5 defects found by the ~440px mobile tap-through test.
Verified with a local Playwright probe at 440×900 (geometry measured, not
eyeballed) and the full e2e suite against a local serve: **13/13 passed**.

## 1. Photo band image does not render
- **Cause:** the band `<img>` carried `loading="lazy"`, so on the phone it was
  not fetched until scrolled into view; until then the band showed only the
  dark scrim gradient over the section, reading as a solid dark maroon panel.
  The img was also in normal flow, so its paint depended on load state.
- **Fix:** removed `loading="lazy"` (the image now loads with the page and is
  decoded before the user reaches it), made the img `position:absolute;
  inset:0` inside the band so it fills the band unconditionally once loaded,
  and gave `.photo-band` a plum-deep background so the brief loading state
  looks intentional. Verified: `img.complete === true` before any scrolling.

## 2. Malformed phone display ("+44 07123456789")
- **Cause:** the code screen built the string as `"+44 " + raw input`, keeping
  the UK trunk 0.
- **Fix:** new `formatUKNumber()` in app.js — strips non-digits, drops a typed
  `44` prefix or the trunk `0`, groups 4 + rest. `07123456789` now displays
  as **+44 7123 456789** (verified in the probe).

## 3. Quiz delta badge misplaced
- **Cause:** `#deltaChip` was a single element absolutely positioned at the
  top-right of the whole trait-bars wrap (`top:-6px; right:0`), so it always
  sat on the first (Warmth) row, overlapping the bar's right end, whichever
  trait actually gained.
- **Fix:** JS now records each trait's row element (`traitRows`) when the bars
  are built, and `showDeltaChip()` moves the chip into the gaining trait's own
  row. CSS positions it in the gap above that row, right-aligned to the end of
  that row's bar (`bottom:calc(100% + 2px); right:36px`), with row spacing
  (1rem margins, tighter 16px rows, compact chip) sized so the badge clears
  both its own bar and the bar above. Verified numerically for Q6 "+18 Depth":
  chip parent = Depth row, chip bottom 2px above the Depth row top, chip top
  1px below the Warmth bar's bottom edge — clear of both bars.

## 4. Primary CTAs below the fold on mobile
- **Cause:** at ≤520px the phone frame was `height:calc(100dvh - 12px)` —
  effectively the full viewport — so with the sticky header (~70px) over its
  top, the bottom ~70px holding the CTA dock sat below the fold; the demo
  section also had `scroll-margin-top: 0`, letting anchor jumps slide the
  frame top under the header.
- **Fix:** mobile frame height is now `calc(100dvh - 76px)` (header height +
  clearance) with `min-height:540px`; `.phone` gets `scroll-margin-top:76px`
  and `#demo` gets `scroll-margin-top:84px`. Screens also scroll internally on
  small screens (`overflow-y:auto`) as a safety net on short viewports.
  Supporting trims so the tallest fixed screen (quiz) fits the shorter frame
  with zero overflow at 440×900: option height 60→56px, tighter quiz/trait
  card spacing and row line-height. The verify screen was also tightened
  (oval 200×258 → 168×208, consent/steps spacing) — its primary "I'm ready"
  button is now fully visible at 440×900 without scrolling; the secondary
  "Maybe later" sits at the fold edge and the fine print scrolls internally
  (verify content is 853px and cannot fit a 794px screen without gutting the
  design).

## 5. Empty gap in phone screens
- **Cause:** `.cta-dock` is bottom-pinned (`margin-top:auto`) while screen
  content is short, leaving one large void between content and button on the
  phone, code and photos screens (measured ~400px on the phone screen).
- **Fix:** on those three screens the heading/content and the dock now form
  one centred group: the heading (phone/code) or photo grid takes
  `margin-top:auto`, the dock takes `margin-top:1rem; margin-bottom:auto`, so
  free space splits evenly above and below the group instead of pooling above
  the button. Measured on the phone screen: hint→button gap is now 16px, with
  ~215px balanced above the heading and below the dock. Screens with scroll
  areas (finale, discovery, daily, match, profile, chat) already fill the
  frame and were left alone.

## Not changed
- No ids/classes used by `~/workspace/serenly-e2e/tests/serenly.e2e.ts` were
  renamed; no behaviour the suite checks was altered.
- Desktop layout is unchanged apart from the shared spacing trims noted in
  defect 4 (quiz options 56px, tighter trait rows) and the verify oval size.
- Not deployed — no GitHub push made.
