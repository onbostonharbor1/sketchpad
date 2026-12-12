/* drawRegistry/curves/lissajous.js
   ============================================================
   Lissajous (curve library)
   ============================================================
   A Lissajous figure: x = sin(a t + phase), y = sin(b t).
   The points come from lissajousPoints() in draw/curves.js. The behaviour the
   object shares with the other curves and shapes (handles, Spacing,
   outline, stitch, drawing) is in draw/ringShared.js.
   Extra settings: a: 3, b: 2, phase: 90.
   ============================================================ */

import { STITCHES, ringInit, ringUpdate, ringCurvePoints, ringDraw } from "/draw/ringShared.js";
import { lissajousPoints } from "/draw/curves.js";

window.drawRegistry_lissajous = {
  name:        "Lissajous",
  id:          "lissajous",
  version:     1,                        // whole numbers; raise when params change meaning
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
    spacingStrength: 0,                  // S28: 0 lays the points as before
    spacingCentre:   180,                // degrees round from the first point where they are closest
    color:     "#0044cc",
    a: 3,
    b: 2,
    phase: 90,
    points:    []
  },

  controls: {
    size:      { widget: "range", min: 20, max: 400, step: 5, label: "Size" },
    steps:     { widget: "range", min: 3, max: 400, step: 1, label: "Steps" },
    spacing:   "group",                  // Spacing and Closest at (ui/controls/builders/conventions.js)
    outline:   { widget: "checkbox", label: "Outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "range", min: 1, max: 100, step: 1, label: "Skip", belongsToGroup: "chords" },
    factor:    { widget: "range", min: -10, max: 10, step: 0.1, label: "Factor", belongsToGroup: "timesTable" },
    a: { widget: "range", min: 1, max: 9, step: 1, label: "a" },
    b: { widget: "range", min: 1, max: 9, step: 1, label: "b" },
    phase: { widget: "range", min: 0, max: 180, step: 5, label: "Phase" },
    color:     { widget: "colorPicker", label: "Color" },
    lineWidth: { widget: "range", min: 0.25, max: 3, step: 0.25, label: "Line wid." }
  },

  /* init: the two handles, from the midpoint and the size, if not set yet. */
  init() {
    ringInit(this);
  },

  /* update: keeps the handles and the size in step (ringUpdate). */
  update() {
    ringUpdate(this);
  },

  /* curvePoints: the object's points now (ringCurvePoints, with the Spacing setting). */
  curvePoints() {
    return ringCurvePoints(this.params, lissajousPoints, true);
  },

  /* draw: the outline if ticked, then the stitch lines (ringDraw). */
  draw() {
    ringDraw(this.params, this.curvePoints(), true);
  }
};

// end lissajous.js
