/* drawRegistry/curves/limacon.js
   ============================================================
   Limacon (curve library)
   ============================================================
   A limacon: an oval, a heart or a loop inside a loop, by the loop setting.
   The points come from limaconPoints() in draw/curves.js. The behaviour the
   object shares with the other curves and shapes (handles, outline,
   stitch, drawing) is in draw/ringShared.js.
   Extra settings: loop: 1.5.

   WHAT THE SETTINGS DO
   --------------------
   Loop: r = (1 + loop cos t). Below 1 a dimpled oval (0 is a circle), 1 the
   heart shape (cardioid), above 1 a second loop inside.
   ============================================================ */

import { STITCHES, ringInit, ringUpdate, ringCurvePoints, ringDraw } from "/draw/ringShared.js";

window.drawRegistry_limacon = {
  name:        "Limacon",
  id:          "limacon",
  version:     2,                        // whole numbers; raise when params change meaning
  firstOrder:  true,
  source:      "internal",
  tags:        ["polar"],
  description: "A limacon: an oval, a heart or a loop inside a loop, by the loop setting.",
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
    loop: 1.5,
    points:    []
  },

  help: {
    loop: "Below 1 a dimpled oval (0 is a circle), 1 the heart shape, above 1 a second loop inside.",
  },
  controls: {
    size:      { widget: "macro", type: "radius", label: "Size" },
    steps: { widget: "macro", type: "steps" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    loop: { widget: "range", min: 0, max: 3, step: 0.1, label: "Loop" },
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

// end limacon.js
