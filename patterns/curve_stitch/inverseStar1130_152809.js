/* ===========================================================
   GENERATED PATTERN (from Draw / drawRegistry)
   -----------------------------------------------------------
   Category: curve_stitch
   drawRegistry id: inverseStar
   Notes:
     - This file is generated from the CURRENT Draw parameters.
     - It rehydrates by importing the drawRegistry module and
       then applying the saved params.
=========================================================== */

import "/drawRegistry/curve_stitch/inverseStar.js";

export function runPattern() {
  const entry = window.drawRegistry["inverseStar"];
  if (!entry) throw new Error("runPattern: window.drawRegistry['inverseStar'] missing");

  // Saved parameters from the Draw tab (current state)
  const s = {
    "midpoint": {
      "x": 324,
      "y": 290.6499938964844
    },
    "radius": 200,
    "numNodes": 5,
    "numSteps": 20,
    "rotate": 210,
    "shorten": 0,
    "xScale": 1.4,
    "yScale": 1,
    "color": "#008040",
    "lineWidth": 2,
    "points": [
      {
        "x": 324,
        "y": 290.6499938964844
      }
    ]
  };

  // Draw with a private copy, so the shared registry object keeps its own
  // settings (Object.create falls back on entry for init, update and draw).
  const inst = Object.create(entry);
  inst.params = s;
  inst.elements = null;
  inst.init();
  inst.update(inst.params);
  inst.draw();

} // end runPattern
