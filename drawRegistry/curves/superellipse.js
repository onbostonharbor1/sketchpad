/* drawRegistry/curves/superellipse.js
   ============================================================
   Superellipse (curve library)
   ============================================================
   |x|^p + |y|^p = 1: a circle at 2, a squircle at 4, a star below 1.
   Built by makeCurveObject (draw/factory.js) from the equations `superellipse` in
   draw/curves.js.
   Extra settings: power: 4.

   WHAT THE SETTINGS DO
   --------------------
   Power: |x|^p + |y|^p = 1. 2 is a circle, 4 a rounded square, 1 a diamond,
   below 1 a four-pointed star with hollow sides.
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { superellipse } from "/draw/curves.js";

window.drawRegistry_superellipse = makeCurveObject({
  name:        "Superellipse",
  id:          "superellipse",
  tags:        ["superellipse"],
  description: "|x|^p + |y|^p = 1: a circle at 2, a squircle at 4, a star below 1.",
  curve:       superellipse,

  params: { power: 4 },
  help: {
    power: "2 is a circle, 4 a rounded square, 1 a diamond, below 1 a four-pointed star with hollow sides."
  },
  controls: {
    power:     { widget: "range", min: 0.2, max: 10, step: 0.1, label: "Power" }
  }
});

// end superellipse.js
