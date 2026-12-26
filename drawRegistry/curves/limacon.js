/* drawRegistry/curves/limacon.js
   ============================================================
   Limacon (curve library)
   ============================================================
   A limacon: an oval, a heart or a loop inside a loop, by the loop setting.
   Built by makeCurveObject (draw/factory.js) from the equations `limacon` in
   draw/curves.js.
   Extra settings: loop: 1.5.

   WHAT THE SETTINGS DO
   --------------------
   Loop: r = (1 + loop cos t). Below 1 a dimpled oval (0 is a circle), 1 the
   heart shape (cardioid), above 1 a second loop inside.
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { limacon } from "/draw/curves.js";

window.drawRegistry_limacon = makeCurveObject({
  name:        "Limacon",
  id:          "limacon",
  tags:        ["polar"],
  description: "A limacon: an oval, a heart or a loop inside a loop, by the loop setting.",
  curve:       limacon,

  params: { loop: 1.5 },
  help: {
    loop: "Below 1 a dimpled oval (0 is a circle), 1 the heart shape, above 1 a second loop inside."
  },
  controls: {
    loop: { widget: "range", min: 0, max: 3, step: 0.1, label: "Loop" }
  }
});

// end limacon.js
