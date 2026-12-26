/* drawRegistry/curves/epicycloid.js
   ============================================================
   Epicycloid (curve library)
   ============================================================
   A circle rolling round the outside of a circle: lobes cusps.
   Built by makeCurveObject (draw/factory.js) from the equations `epicycloid` in
   draw/curves.js.
   Extra settings: lobes: 3.

   WHAT THE SETTINGS DO
   --------------------
   Lobes: how many times the small circle's cusp comes round, one bulge each.
   1 is the heart shape (cardioid), 2 the kidney shape (nephroid).
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { epicycloid } from "/draw/curves.js";

window.drawRegistry_epicycloid = makeCurveObject({
  name:        "Epicycloid",
  id:          "epicycloid",
  tags:        ["roulette", "spirograph"],
  description: "A circle rolling round the outside of a circle: lobes cusps.",
  curve:       epicycloid,

  params: { lobes: 3 },
  help: {
    lobes: "How many bulges there are. 1 is the heart shape (cardioid), 2 the kidney shape (nephroid)."
  },
  controls: {
    lobes: { widget: "range", min: 1, max: 12, step: 1, label: "Lobes" }
  }
});

// end epicycloid.js
