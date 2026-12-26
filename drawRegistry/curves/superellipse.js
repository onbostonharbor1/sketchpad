/* drawRegistry/curves/superellipse.js
   ============================================================
   Superellipse (curve library)
   ============================================================
   |x|^p + |y|^p = 1: a circle at 2, a squircle at 4, a star below 1.
   The points come from superellipsePoints() in draw/curves.js. The behaviour the
   object shares with the other curves and shapes (handles, outline,
   stitch, drawing) is in draw/ringShared.js.
   Extra settings: power: 4.

   WHAT THE SETTINGS DO
   --------------------
   Power: |x|^p + |y|^p = 1. 2 is a circle, 4 a rounded square, 1 a diamond,
   below 1 a four-pointed star with hollow sides.
   ============================================================ */

import { STITCHES, ringInit, ringUpdate, ringCurvePoints, ringDraw } from "/draw/ringShared.js";

window.drawRegistry_superellipse = {
  name:        "Superellipse",
  id:          "superellipse",
  version:     2,                        // whole numbers; raise when params change meaning
  firstOrder:  true,
  source:      "internal",
  tags:        ["superellipse"],
  description: "|x|^p + |y|^p = 1: a circle at 2, a squircle at 4, a star below 1.",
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
    power: 4,
    points:    []
  },

  help: {
    power: "2 is a circle, 4 a rounded square, 1 a diamond, below 1 a four-pointed star with hollow sides.",
  },
  controls: {
    size:      { widget: "macro", type: "radius", label: "Size" },
    steps:     { widget: "macro", type: "steps" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    power:     { widget: "range", min: 0.2, max: 10, step: 0.1, label: "Power" },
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

// end superellipse.js
