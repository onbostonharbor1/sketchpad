/* drawRegistry/curves/cardioid.js
   ============================================================
   Cardioid (curve library)
   ============================================================
   The heart curve, with its cusp at the centre.
   Built by makeCurveObject (draw/factory.js) from the equations `cardioid` in
   draw/curves.js.
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { cardioid } from "/draw/curves.js";

window.drawRegistry_cardioid = makeCurveObject({
  name:        "Cardioid",
  id:          "cardioid",
  tags:        ["polar"],
  description: "The heart curve, with its cusp at the centre.",
  curve:       cardioid
});

// end cardioid.js
