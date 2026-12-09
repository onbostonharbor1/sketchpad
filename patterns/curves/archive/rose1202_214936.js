/* ===========================================================
   GENERATED PATTERN (from Draw / drawRegistry)
   -----------------------------------------------------------
   Category: curves
   drawRegistry id: rose
   Notes:
     - This file is generated from the CURRENT Draw parameters.
     - It rehydrates by importing the drawRegistry module and
       then applying the saved params.
=========================================================== */

import "/drawRegistry/curves/rose.js";

export function runPattern() {
  const entry = window.drawRegistry["rose"];
  if (!entry) throw new Error("runPattern: window.drawRegistry['rose'] missing");

  // Saved parameters from the Draw tab (current state)
  const s = {
    "midpoint": {
      "x": 300,
      "y": 300
    },
    "size": 150,
    "steps": 120,
    "outline": true,
    "stitch": "chords",
    "skip": 10,
    "factor": 2,
    "color": "#0044cc",
    "lineWidth": 1,
    "k": 5,
    "points": [
      {
        "x": 300,
        "y": 300
      },
      {
        "x": 450,
        "y": 300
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
