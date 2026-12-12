/* drawRegistry/shapes/polygon.js
   ============================================================
   Polygon (shape palette)
   ============================================================
   A regular polygon outline, its points spread evenly along the sides.
   The points come from polygonPoints() in draw/curves.js. The behaviour the
   object shares with the other curves and shapes (handles, Spacing,
   outline, stitch, drawing) is in draw/ringShared.js.
   Extra settings: sides: 5.
   ============================================================ */

import { STITCHES, ringInit, ringUpdate, ringCurvePoints, ringDraw } from "/draw/ringShared.js";
import { polygonPoints } from "/draw/curves.js";

window.drawRegistry_polygon = {
  name:        "Polygon",
  id:          "polygon",
  version:     1,                        // whole numbers; raise when params change meaning
  firstOrder:  true,
  source:      "internal",
  tags:        ["shape"],
  description: "A regular polygon outline, its points spread evenly along the sides.",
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
    sides: 5,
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
    sides: { widget: "range", min: 3, max: 24, step: 1, label: "Sides" },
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
    return ringCurvePoints(this.params, polygonPoints, true);
  },

  /* draw: the outline if ticked, then the stitch lines (ringDraw). */
  draw() {
    ringDraw(this.params, this.curvePoints(), true);
  }
};

// end polygon.js
