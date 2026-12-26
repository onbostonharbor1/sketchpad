/* drawRegistry/curves/astroid.js
   ============================================================
   Astroid (curve library)
   ============================================================
   The four-cusped star: x = cos^3 t, y = sin^3 t.
   Built by makeCurveObject (draw/factory.js) from the equations `astroid` in
   draw/curves.js.
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { astroid } from "/draw/curves.js";

window.drawRegistry_astroid = makeCurveObject({
  name:        "Astroid",
  id:          "astroid",
  tags:        ["roulette"],
  description: "The four-cusped star: x = cos^3 t, y = sin^3 t.",
  curve:       astroid
});

// end astroid.js
