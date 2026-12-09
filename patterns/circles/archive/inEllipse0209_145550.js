/* ===========================================================
   GENERATED PATTERN (from Draw / drawRegistry)
   -----------------------------------------------------------
   Category: circles
   drawRegistry id: inEllipse
   Notes:
     - This file is generated from the CURRENT Draw parameters.
     - It rehydrates by importing the drawRegistry module and
       then applying the saved params.
=========================================================== */

import "/drawRegistry/circles/inEllipse.js";

export function runPattern() {
  const entry = window.drawRegistry["inEllipse"];
  if (!entry) throw new Error("runPattern: window.drawRegistry['inEllipse'] missing");

  // Saved parameters from the Draw tab (current state)
  const s = {
    "midpoint": {
      "x": 297.9666748046875,
      "y": 283.06666564941406
    },
    "color": "hsl(65, 100%, 42%)",
    "lineWidth": 1,
    "ellipse": {
      "a": 500,
      "b": 250
    },
    "numNodes": 120,
    "chordLength": 20,
    "startSkip": 0,
    "endSkip": 0,
    "withinCirc": 0,
    "rotate": 295,
    "points": [
      {
        "x": 297.9666748046875,
        "y": 283.06666564941406
      }
    ]
  };

  // Apply params + redraw deterministically
  // Draw with a private copy, so the shared registry object keeps its own
  // settings (Object.create falls back on entry for init, update and draw).
  const inst = Object.create(entry);
  inst.params = s;
  inst.elements = null;
  inst.init();
  inst.update(inst.params);
  inst.draw();

} // end runPattern
