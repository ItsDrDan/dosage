# Convert It! (was Dose Right!)

Unit conversion and dosage practice for CHEM 3A and CHEM 1A, built on textbook Sections 1.4 (conversions, density), 11.3 and 11.4.

Current version: 2.1.0

- v2.1 (2026-12-23): Prefix Power-Up (ItsDrDan/metric) is now a Learn tile under 🧪 Unit Conversions (`?mode=prefix`), so the Study Hub shows one conversions game. Its code is not copied: `games/brand/gameframe.v1.js` shows the live game with `?embed=1`. It still has its own link, saved progress and class-report rows. Fix prefix questions in the metric repo.

- v2.0.2 (2026-12-18, Fable review fixes): Case steps that build on a rounded answer now also accept the answer worked from that rounded value. Burn case: 4 × kg × %TBSA with the rounded kg (88.0 kg gives 12,320 mL; the key from the unrounded 87.98 kg is 12,317), then half and mL/h from those. Victor case: percent increase from the rounded new rate (133 mL/h gives 6.40%; 133.33 gives 6.67%). Infusion case: pump rate from the rounded mcg/min and mcg/mL. The worked lines show the unrounded value they use, plus a note when the rounded route gives a different accepted number.

- v2.0 (2026-12-16): Renamed Convert It! and added a 🧪 Unit Conversions topic next to 💊 Dosage Math (a two-button switch above the modes). Students asked in the Fall 2026 survey for the "drag the units" conversion game back.
  - Learn: 🥾 Conversion Trail, 6 stops (metric, US ↔ metric, two or more steps, squared and cubed, density as a factor, rates). Each stop opens with a worked example, then 5 questions with hints.
  - Practice: Build the Setup (tap factors; one distractor tile) and Solve It (typed answers, sig figs only, no charting form).
  - Test yourself: Conversion Check, 10 questions, one try each, then Fix My Mistakes.
  - Factors: metric and 2.54 cm/in, 12 in/ft, 16 oz/lb, 4 qt/gal, 5280 ft/mi are exact. 453.59 g/lb, 2.205 lb/kg, 0.946 L/qt, 3.785 L/gal, 1.6093 km/mi and 39.37 in/m are measured and count for sig figs.
  - Clearer wrong-answer feedback (all typed conversion answers): "off by a factor of 10/100/1000" and "went the wrong direction" messages. A redraw rule keeps answers and givens free of unclear trailing zeros (no "26600 m" at 3 sig figs).
  - Deep links: `?track=conv` or `?mode=trail|cbuild|csolve|cquiz`. Old `?mode=` links (setup, syringe, …) still open Dosage Math. New visitors start on the Conversion Trail.
  - `tools/check.js` now also recomputes every conversion chain, checks the textbook examples (15 cm = 5.906 in, etc.), sig-fig rules and power-of-ten feedback.

- v1.11 (2026-12-15): Desktop layout (1100 px and wider). The Learn / Practice / Test yourself groups sit side by side in one row, so the whole question and Check show on the first screen (the card starts at about 460 px instead of 724). The change is in `tools/page-src.html` (rebuilt with `node tools/build.js`). Phones and tablets are unchanged.

Play: https://itsdrdan.github.io/dosage/

Modes: Factor Builder, Syringe Lab, Weight Dosing, IV Pump, IV Fluids & Dilution, Patient Cases, Skill Check.
Deep links: `?mode=setup|syringe|weight|iv|percent|cases|quiz`, `?mode=cases&path=dental`, `?mode=percent&focus=solutions|dilution`.

First-time tour (🧭 Tour button replays it). It does not start on its own for returning students or `?mode=` / `?focus=` / `?path=` links. Since 1.4.2 it runs on the shared `games/brand/tour.v2.js`.

Still seven mode buttons. Error checks, estimating, label reading and safe charting rotate into the practice modes. Patient Cases has one program menu with 29 cases, including a nursing library for oral, injection, IV, pediatric, critical care, and intake and output math. Fix My Mistakes appears in Skill Check only when a student has misses.

Typed answers: course sig figs (8.00 mL) and the clinical charting form (8 mL, no trailing zeros, leading zero below 1) both count as right. Since 1.5, a 📝 tip after each answer shows the charted form when it differs from the sig-fig answer.

Since 1.6, worked answers use OpenStax-style equations (shared `games/brand/mathfmt.v1.js`, display only): each equation sits on its own centered line, divisions are stacked fractions, and the dilution variables (*V*₁, *C*₂) are italic. Answers, grading and wording are unchanged.

Since 1.9 (class-method batch 2), every hint and worked answer is one dimensional-analysis chain, the way Dr. Dan teaches it: start with the term that stands alone, write each "per" as a fraction so the units cancel, and end in the unit asked for. A nursing shortcut ("pump rate = volume ÷ time") appears only as a small "Nurses also write it as" note under the chain. `tools/check.js` multiplies out every worked chain a student sees and checks it against the line's result and the graded answer, and fails if a hint or worked answer uses a ÷ shortcut outside the true formulas (dilution, BSA, percent change, burn formula).

Since 1.10, every worked answer ends with a closed **📋 How we solve it in class** card (shared `games/brand/methods.v1.js`, `dose.*` cards): the steps the way Dr. Dan does them in class, picked from the question's topic (`METHOD_OF` in `tools/page-src.html`). It shows only after a right answer, Show answer, or a Skill Check miss.

Orders and limits are invented, and so are most drug names. This is math practice, not dosing guidance.

## Editing

Edit `tools/page-src.html` and `tools/engine-src.js`, then run:

```bash
node tools/build.js
```

```bash
node tools/check.js
```

`node tools/check-mathfmt.js` runs the page's equation formatting on every generated question and fails if any wording changes, an equation line is empty, or a unit is set in italic.

The checkers need the `games` repo beside this one, for `brand/chemparse.v2.js`.

Copyright (c) 2026 Daniel Kwasniewski (ItsDrDan). All rights reserved. See LICENSE.
