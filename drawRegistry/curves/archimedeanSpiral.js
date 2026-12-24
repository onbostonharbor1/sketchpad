/* drawRegistry/curves/archimedeanSpiral.js
   ============================================================
   Archimedean Spiral (curve library)
   ============================================================
   A spiral from the centre outward, turns turns (not closed).
   The points come from archimedeanSpiralPoints() in draw/curves.js. The behaviour the
   object shares with the other curves and shapes (handles, outline,
   stitch, drawing) is in draw/ringShared.js.
   Extra settings: turns: 3.

   WHAT THE SETTINGS DO
   --------------------
   Turns: how many times the spiral goes round from the centre out to its size.
   More turns put the coils closer together.
   ============================================================ */

import { STITCHES, ringInit, ringUpdate, ringCurvePoints, ringDraw } from "/draw/ringShared.js";

window.drawRegistry_archimedeanSpiral = {
  name:        "Archimedean Spiral",
  id:          "archimedeanSpiral",
  version:     2,                        // whole numbers; raise when params change meaning
  firstOrder:  true,
  source:      "internal",
  tags:        ["spiral"],
  description: "A spiral from the centre outward, turns turns (not closed).",
  status:      "",
  hover:       "",
  background:  null,
  overlays:    [],
  transforms:  [],
  elements:    null,
  interactive: true,

  params: {
    midpoint:  { x: 300, y: 300 },
    size:      150,
    steps:     120,
    outline:   true,
    stitch:    "none",
    skip:      10,
    factor:    2,
    grow:      0.4,
    wave:      0,
    waveCount: 8,
    shake:     0,
    color:     "#0044cc",
    turns: 3,
    points:    []
  },

  help: {
    turns: "How many times the spiral goes round from the centre to its size. More turns put the coils closer.",
  },
  controls: {
    size:      { widget: "macro", type: "radius", label: "Size" },
    steps: { widget: "macro", type: "steps" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    turns: { widget: "range", min: 1, max: 12, step: 0.5, label: "Turns" },
    wave:      { widget: "macro", type: "wave" },
    waveCount: { widget: "macro", type: "waveCount" },
    shake:     { widget: "macro", type: "shake" },
    color:     { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },

  /* init: the two handles, from the midpoint and the size, if not set yet. */
  init() {
    ringInit(this);
  },

  /* update: keeps the handles and the size in step (ringUpdate). */
  update() {
    ringUpdate(this);
  },

  /* draw: the outline if ticked, then the stitch lines (ringDraw). */
  draw() {
    ringDraw(this.params, ringCurvePoints(this), false);
  }
};

// end archimedeanSpiral.js
