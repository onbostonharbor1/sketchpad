/* drawRegistry/curves/hypocycloid.js
   ============================================================
   Hypocycloid (curve library)
   ============================================================
   A circle rolling round the inside of a circle: a star of cusps.
   Built by makeCurveObject (draw/factory.js) from the equations `hypocycloid` in
   draw/curves.js.
   Extra settings: cusps: 3.

   WHAT THE SETTINGS DO
   --------------------
   Cusps: the number of sharp points. 3 is the deltoid, 4 the astroid; a higher
   number approaches a circle with small teeth.
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { hypocycloid } from "/draw/curves.js";

window.drawRegistry_hypocycloid = makeCurveObject({
  name:        "Hypocycloid",
  id:          "hypocycloid",
  tags:        ["roulette", "spirograph"],
  description: "A circle rolling round the inside of a circle: a star of cusps.",
  curve:       hypocycloid,

  params: { cusps: 3 },
  help: {
    cusps: "The number of sharp points: 3 the deltoid, 4 the astroid; higher approaches a toothed circle."
  },
  controls: {
    cusps: { widget: "range", min: 2, max: 12, step: 1, label: "Cusps" }
  }
});

// end hypocycloid.js
