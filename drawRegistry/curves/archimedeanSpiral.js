/* drawRegistry/curves/archimedeanSpiral.js
   ============================================================
   Archimedean Spiral (curve library)
   ============================================================
   A spiral from the centre outward, turns turns (not closed).
   Built by makeCurveObject (draw/factory.js) from the equations `archimedeanSpiral` in
   draw/curves.js.
   Extra settings: turns: 3.

   WHAT THE SETTINGS DO
   --------------------
   Turns: how many times the spiral goes round from the centre out to its size.
   More turns put the coils closer together.
   ============================================================ */

import { makeCurveObject } from "/draw/factory.js";
import { archimedeanSpiral } from "/draw/curves.js";

window.drawRegistry_archimedeanSpiral = makeCurveObject({
  name:        "Archimedean Spiral",
  id:          "archimedeanSpiral",
  tags:        ["spiral"],
  description: "A spiral from the centre outward, turns turns (not closed).",
  curve:       archimedeanSpiral,

  params: { turns: 3 },
  help: {
    turns: "How many times the spiral goes round from the centre to its size. More turns put the coils closer."
  },
  controls: {
    turns: { widget: "range", min: 1, max: 12, step: 0.5, label: "Turns" }
  }
});

// end archimedeanSpiral.js
