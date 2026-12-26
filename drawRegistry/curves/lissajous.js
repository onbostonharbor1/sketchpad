/* drawRegistry/curves/lissajous.js
   ============================================================
   Lissajous (curve library)
   ============================================================
   A Lissajous figure: x = sin(a t + phase), y = sin(b t).
   Built by makeCurveObject (draw/factory.js) from the equations `lissajous` in
   draw/curves.js.
   Extra settings: a: 3, b: 2, phase: 90.

   WHAT THE SETTINGS DO
   --------------------
   a  how many times the curve swings across; b  how many times it swings up and
   down. Their ratio sets the figure: 3 and 2 make a pretzel, equal numbers make
   an ellipse, a line or a circle. Large numbers give a tight weave.
   Phase slides the across swing against the up swing, which appears to turn the
   figure; at some values it folds flat onto itself.
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { lissajous } from "/draw/curves.js";

window.drawRegistry_lissajous = makeCurveObject({
  name:        "Lissajous",
  id:          "lissajous",
  tags:        ["lissajous", "parametric"],
  description: "A Lissajous figure: x = sin(a t + phase), y = sin(b t).",
  curve:       lissajous,

  params: { a: 3, b: 2, phase: 90 },
  help: {
    a: "How many times the curve swings across. With Up it sets the figure: 3 and 2 make a pretzel; equal numbers an ellipse, line or circle.",
    b: "How many times the curve swings up and down. Large numbers give a tight weave.",
    phase: "Slides the across swing against the up swing, which appears to turn the figure; at some values it folds flat."
  },
  controls: {
    a: { widget: "range", min: 1, max: 9, step: 1, label: "Across (a)" },
    b: { widget: "range", min: 1, max: 9, step: 1, label: "Up (b)" },
    phase: { widget: "range", min: 0, max: 180, step: 5, label: "Phase" }
  }
});

// end lissajous.js
