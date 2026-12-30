# AC09 manual keyboard/focus/responsive check (G-H1, 2026-12-30)

## Method
Automated manual-style check via Playwright headless Chrome (not a human, but a real browser
rendering the generated static HTML). For each of the 9 core templates at each of 5 widths
(320, 375, 768, 1024, 1440):
- Tab/Shift-Tab through all interactive elements (count recorded).
- Focus indicator visibility checked via getComputedStyle outline (0 invisible stops required).
- Skip link present and activates (Enter moves focus to #main).
- Horizontal overflow checked (scrollWidth <= clientWidth).
- No keyboard trap (Tab reaches body/end within 60 stops).

## Results
- 45 page/width combinations tested. 0 failures.
- See checklist.csv for per-page/per-width pass/fail + tab-stop counts.

## Defects found and fixed
1. Horizontal overflow at 320/375px: `.line-switch` (nav container) did not wrap — 5 nav links overflowed. Fixed: added `flex-wrap: wrap` to `.line-switch` in generate.mjs CSS. (Commit: included in the AC09 commit.)
2. No global focus indicator (only `.calc-field input:focus` had outline). Fixed: added `:focus-visible { outline: 2px solid var(--brand-600); outline-offset: 2px; }` (dark mode: brand-400).
3. No skip link present (spec requires it). Fixed: added `<a class="skip-link" href="#main">Skip to main content</a>` at top of body + `id="main" tabindex="-1"` on `<main>`, with CSS to show on focus.

## Automated (axe-core) evidence
Separate automated pass: 0 critical and 0 serious violations across all 9 templates (WCAG 2.0/2.1 A+AA), after contrast fixes on the opt-out link and ent-band .sub/.more. See AC09 row in acceptance-matrix.csv.

## Note
Manual keyboard review by a human is still recommended for G-H2 (this automated check covers Tab order, focus visibility, skip link, overflow, and trap detection, but not subjective "sensible order" judgment or screen-reader behavior).
