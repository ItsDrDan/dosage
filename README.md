# Dose Right!

Dosage calculation practice for CHEM 3A, built on textbook Sections 1.4.4, 1.4.5, 11.3 and 11.4.

Current version: 1.11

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
