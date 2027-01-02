/* drawRegistry/shapes/ellipse.js
   ============================================================
   Ellipse (shape palette)
   ============================================================
   An ellipse outline, its points evenly spaced in angle.
   The points come from ellipsePoints() in draw/curves.js. The behaviour the
   object shares with the other curves and shapes (handles, outline,
   stitch, drawing) is in draw/ringShared.js.
   Extra settings: ratio: 0.6.
   ============================================================ */

import { STITCHES, ringInit, ringUpdate, ringCurvePoints, ringDraw } from "/draw/ringShared.js";

window.drawRegistry_ellipse = {
  name:        "Ellipse",
  id:          "ellipse",
  version:     2,                        // whole numbers; raise when params change meaning
  firstOrder:  true,
  source:      "internal",
  tags:        ["shape"],
  description: "An ellipse outline, its points evenly spaced in angle.",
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
    gapLeast:  1,
    gapMost:   0,
    rangeFrom: 0,
    rangeTo:   100,
    wave:      0,
    waveCount: 8,
    jitter:    0,
    jitterMode: "xy",
    jitterSeed: 1,
    jitterDetail: 4,
    jitterDistribution: "uniform",
    color:     "#0044cc",
    ratio: 0.6,
    points:    []
  },

  controls: {
    size:      { widget: "macro", type: "radius", label: "Size" },
    steps: { widget: "macro", type: "steps" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    gapLeast:  { widget: "macro", type: "gapLeast", belongsToGroup: "allPairs" },
    gapMost:   { widget: "macro", type: "gapMost", belongsToGroup: "allPairs" },
    rangeFrom: { widget: "macro", type: "rangeFrom" },
    rangeTo:   { widget: "macro", type: "rangeTo" },
    ratio: { widget: "range", min: 0.1, max: 2, step: 0.05, label: "Height / width" },
    wave:      { widget: "macro", type: "wave" },
    waveCount: { widget: "macro", type: "waveCount" },
    jitter:    { widget: "macro", type: "jitter" },
    jitterMode: { widget: "macro", type: "jitterMode" },
    jitterSeed: { widget: "macro", type: "jitterSeed" },
    jitterDetail: { widget: "macro", type: "jitterDetail" },
    jitterDistribution: { widget: "macro", type: "jitterDistribution" },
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

// end ellipse.js
