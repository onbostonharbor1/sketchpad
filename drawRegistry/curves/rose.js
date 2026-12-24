/* drawRegistry/curves/rose.js
   ============================================================
   Rose (curve library)
   ============================================================
   A rose curve: k petals for odd k, 2k for even k.
   The points come from rosePoints() in draw/curves.js. The behaviour the
   object shares with the other curves and shapes (handles, outline,
   stitch, drawing) is in draw/ringShared.js.
   Extra settings: k: 5.

   WHAT THE SETTINGS DO
   --------------------
   Petals (k): the curve is r = cos(k t). An odd k gives k petals, an even k
   gives 2k. A k that is not whole leaves the flower open.
   ============================================================ */

import { STITCHES, ringInit, ringUpdate, ringCurvePoints, ringDraw } from "/draw/ringShared.js";

window.drawRegistry_rose = {
  name:        "Rose",
  id:          "rose",
  version:     2,                        // whole numbers; raise when params change meaning
  firstOrder:  true,
  source:      "internal",
  tags:        ["rose", "polar"],
  description: "A rose curve: k petals for odd k, 2k for even k.",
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
    k: 5,
    points:    []
  },

  help: {
    k: "The curve is r = cos(k t). An odd k gives k petals, an even k gives 2k. A k that is not whole leaves the flower open.",
  },
  controls: {
    size:      { widget: "macro", type: "radius", label: "Size" },
    steps: { widget: "macro", type: "steps" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    k: { widget: "range", min: 0, max: 12, step: 1, label: "Petals (k)" },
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
    ringDraw(this.params, ringCurvePoints(this), true);
  }
};

// end rose.js
