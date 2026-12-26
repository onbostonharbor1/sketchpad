/* drawRegistry/curves/rose.js
   ============================================================
   Rose (curve library)
   ============================================================
   A rose curve: k petals for odd k, 2k for even k.
   Built by makeCurveObject (draw/factory.js) from the equations `rose` in
   draw/curves.js.
   Extra settings: k: 5.

   WHAT THE SETTINGS DO
   --------------------
   Petals (k): the curve is r = cos(k t). An odd k gives k petals, an even k
   gives 2k. A k that is not whole leaves the flower open.
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { rose } from "/draw/curves.js";

window.drawRegistry_rose = makeCurveObject({
  name:        "Rose",
  id:          "rose",
  tags:        ["rose", "polar"],
  description: "A rose curve: k petals for odd k, 2k for even k.",
  curve:       rose,

  params: { k: 5 },
  help: {
    k: "The curve is r = cos(k t). An odd k gives k petals, an even k gives 2k. A k that is not whole leaves the flower open."
  },
  controls: {
    k: { widget: "range", min: 0, max: 12, step: 1, label: "Petals (k)" }
  }
});

// end rose.js
