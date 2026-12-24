/* drawRegistry/curves/lissajous.js
   ============================================================
   Lissajous (curve library)
   ============================================================
   A Lissajous figure: x = sin(a t + phase), y = sin(b t).
   The points come from lissajousPoints() in draw/curves.js. The behaviour the
   object shares with the other curves and shapes (handles, outline,
   stitch, drawing) is in draw/ringShared.js.
   Extra settings: a: 3, b: 2, phase: 90.

   WHAT THE SETTINGS DO
   --------------------
   a  how many times the curve swings across; b  how many times it swings up and
   down. Their ratio sets the figure: 3 and 2 make a pretzel, equal numbers make
   an ellipse, a line or a circle. Large numbers give a tight weave.
   Phase slides the across swing against the up swing, which appears to turn the
   figure; at some values it folds flat onto itself.
   ============================================================ */

import { STITCHES, ringInit, ringUpdate, ringCurvePoints, ringDraw } from "/draw/ringShared.js";

window.drawRegistry_lissajous = {
  name:        "Lissajous",
  id:          "lissajous",
  version:     2,                        // whole numbers; raise when params change meaning
  firstOrder:  true,
  source:      "internal",
  tags:        ["lissajous", "parametric"],
  description: "A Lissajous figure: x = sin(a t + phase), y = sin(b t).",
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
    a: 3,
    b: 2,
    phase: 90,
    points:    []
  },

  help: {
    a: "How many times the curve swings across. With Up waves it sets the figure: 3 and 2 make a pretzel; equal numbers an ellipse, line or circle.",
    b: "How many times the curve swings up and down. Large numbers give a tight weave.",
    phase: "Slides the across swing against the up swing, which appears to turn the figure; at some values it folds flat.",
  },
  controls: {
    size:      { widget: "macro", type: "radius", label: "Size" },
    steps: { widget: "macro", type: "steps" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    a: { widget: "range", min: 1, max: 9, step: 1, label: "Across waves (a)" },
    b: { widget: "range", min: 1, max: 9, step: 1, label: "Up waves (b)" },
    phase: { widget: "range", min: 0, max: 180, step: 5, label: "Phase" },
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

// end lissajous.js
