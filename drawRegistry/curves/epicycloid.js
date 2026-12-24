/* drawRegistry/curves/epicycloid.js
   ============================================================
   Epicycloid (curve library)
   ============================================================
   A circle rolling round the outside of a circle: lobes cusps.
   The points come from epicycloidPoints() in draw/curves.js. The behaviour the
   object shares with the other curves and shapes (handles, outline,
   stitch, drawing) is in draw/ringShared.js.
   Extra settings: lobes: 3.

   WHAT THE SETTINGS DO
   --------------------
   Lobes: how many times the small circle's cusp comes round, one bulge each.
   1 is the heart shape (cardioid), 2 the kidney shape (nephroid).
   ============================================================ */

import { STITCHES, ringInit, ringUpdate, ringCurvePoints, ringDraw } from "/draw/ringShared.js";

window.drawRegistry_epicycloid = {
  name:        "Epicycloid",
  id:          "epicycloid",
  version:     2,                        // whole numbers; raise when params change meaning
  firstOrder:  true,
  source:      "internal",
  tags:        ["roulette", "spirograph"],
  description: "A circle rolling round the outside of a circle: lobes cusps.",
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
    lobes: 3,
    points:    []
  },

  help: {
    lobes: "How many bulges there are. 1 is the heart shape (cardioid), 2 the kidney shape (nephroid).",
  },
  controls: {
    size:      { widget: "macro", type: "radius", label: "Size" },
    steps: { widget: "macro", type: "steps" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    lobes: { widget: "range", min: 1, max: 12, step: 1, label: "Lobes" },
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

// end epicycloid.js
