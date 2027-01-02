/* ui/figures/figureBezier.js
   ============================================================
   Bezier: a free-standing curve, for Figures only
   ============================================================
   Worklist item 280 (Barry, 1 January 2027: "bezier is purely a figures layer object").
   A curve with four handles in params.points: [0] where it starts, [1] and [2] the control points that pull it,
   [3] where it ends. The handles are dragged on the canvas like any object's (interactor.js); there is no size
   slider, because the handles are the size. Steps is the number of nails, the two ends included, spaced evenly by
   distance along the curve (draw/bezier.js). It is an open curve: one arm of nails, so stitches and welds can use
   it like any other layer.

   It is in the Insert... panel under Curves, but not in Draw: it is added to the registry by registerBezier(),
   which registerTemplates() calls, the way the guides are added for Figures only (figureTemplates.js).

   Settings: the stitch and Vary settings every ring object has (draw/ringShared.js), plus outline, colour and
   line width. Outline draws the curve itself; a stitch draws over it.

   Exports: registerBezier
   ============================================================ */

import { withStringThingDefaults } from "/classes/classes.js";
import { STITCHES, ringDraw } from "/draw/ringShared.js";
import { bezierPoints } from "/draw/bezier.js";


/* BEZIER: the registry object. */
const BEZIER = {
  name:        "Bezier",
  id:          "bezier",
  version:     1,
  firstOrder:  true,
  source:      "internal",
  tags:        ["curve"],
  description: "A free-standing curve with four handles: two ends and two control points.",
  category:    "curves",
  file:        "/ui/figures/figureBezier.js",
  status:      "",
  hover:       "",
  background:  null,
  overlays:    [],
  transforms:  [],
  elements:    null,
  interactive: true,

  params: {
    midpoint:  { x: 300, y: 300 },
    steps:     60,
    outline:   true,
    stitch:    "none",
    skip:      10,
    factor:    2,
    grow:      0.4,
    gapLeast:  1,
    gapMost:   0,
    rangeFrom: 0,
    rangeTo:   100,
    spacingBias: 0,
    jitter:    0,
    jitterMode: "xy",
    jitterSeed: 1,
    jitterDetail: 4,
    jitterDistribution: "uniform",
    wave:      0,
    waveCount: 8,
    color:     "#0044cc",
    points:    []
  },

  controls: {
    steps:     { widget: "macro", type: "steps" },
    outline:   { widget: "macro", type: "outline" },
    stitch:    { widget: "select", options: STITCHES, label: "Stitch", showsGroup: true },
    skip:      { widget: "macro", type: "skip", belongsToGroup: ["chords", "growing"] },
    grow:      { widget: "macro", type: "grow", belongsToGroup: "growing" },
    factor:    { widget: "macro", type: "factor", belongsToGroup: "timesTable" },
    gapLeast:  { widget: "macro", type: "gapLeast", belongsToGroup: "allPairs" },
    gapMost:   { widget: "macro", type: "gapMost", belongsToGroup: "allPairs" },
    rangeFrom: { widget: "macro", type: "rangeFrom" },
    rangeTo:   { widget: "macro", type: "rangeTo" },
    spacingBias: { widget: "macro", type: "spacingBias" },
    jitter:    { widget: "macro", type: "jitter" },
    jitterMode: { widget: "macro", type: "jitterMode" },
    jitterSeed: { widget: "macro", type: "jitterSeed" },
    jitterDetail: { widget: "macro", type: "jitterDetail" },
    jitterDistribution: { widget: "macro", type: "jitterDistribution" },
    wave:      { widget: "macro", type: "wave" },
    waveCount: { widget: "macro", type: "waveCount" },
    color:     { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },

  /* init: the four handles, as an S across the middle, if they are not set yet. */
  init() {
    const p = this.params;
    if (p.points.length === 0) {
      const m = p.midpoint;
      p.points.push({ x: m.x - 150, y: m.y });
      p.points.push({ x: m.x - 75,  y: m.y - 150 });
      p.points.push({ x: m.x + 75,  y: m.y + 150 });
      p.points.push({ x: m.x + 150, y: m.y });
    }
    this.elements = {};
  },

  /* update: nothing to keep in step: the handles are the whole shape. */
  update() {
    const p = this.params;
    p.midpoint = { x: (p.points[0].x + p.points[3].x) / 2, y: (p.points[0].y + p.points[3].y) / 2 };
  },

  /* draw: the curve's nails, with the Vary settings, as the outline if ticked and then the stitch (ringDraw). */
  draw() {
    const p = this.params;
    const nails = bezierPoints(p.points[0], p.points[1], p.points[2], p.points[3], p.steps);
    ringDraw(p, nails, false);
  }
};


/* registerBezier: adds the Bezier object to the draw registry (for Figures only), once. */
export function registerBezier() {
  if (!window.drawRegistry || window.drawRegistry.bezier) return;
  withStringThingDefaults(BEZIER.params, BEZIER.controls);
  window.drawRegistry.bezier = BEZIER;
} // end registerBezier
