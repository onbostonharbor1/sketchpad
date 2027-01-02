/* ui/figures/figureRangeStitch.js
   ============================================================
   Range Stitch: a stitch between a range of one layer's nails and a range of another's, for Figures only
   ============================================================
   Worklist item 281 (Barry, 1 January 2027: "if there are two ranges, it is the same as drawing stitches for
   two parabolas ... all that was needed was two arrays and the number of lines to draw").
   A layer of its own, with no handles. Its settings name two layers (First layer, Second layer, by the numbers
   the layer strip shows) and a range of each one's nails (draw/ranges.js: From and To, percent of the way along
   the nails, so each keeps its place when that layer's Steps change). The first line joins the start of one run to
   the start of the other, the last joins the ends, and Lines of them are spaced evenly between, as a parabola's
   two arms are stitched. Reverse joins the start of the first run to the end of the second, which gives the crossed
   shape instead of the fan. The two runs can be on one layer: give the same layer number for both.

   A layer's nails are those of its first line (its first infrastructure arm, figurePoints.js armsOf), as
   the layer is placed now, its transform included, so the stitch follows when either layer moves. Two layers of
   this kind never read each other, and a layer missing, deleted or without a line draws nothing.

   The layer being drawn is told where it is by figureDraw.js, which sets tabState and layerIndex on the object
   instance before each draw; a draw outside Figures finds neither and draws nothing.

   It is in the Insert... panel under Stitches, not in Draw: registerRangeStitch() adds it to the registry, which
   registerTemplates() calls, as for the Bezier (figureBezier.js).

   Exports: registerRangeStitch
   ============================================================ */

import { withStringThingDefaults } from "/classes/classes.js";
import { armsOf, armPoint } from "./figurePoints.js";
import { isClosed } from "./figureNails.js";
import { drawPairs } from "/draw/drawUtilities.js";
import { rangeOfPoints, pointAlongRun } from "/draw/ranges.js";

const ID = "rangeStitch";


/* RANGE_STITCH: the registry object. */
const RANGE_STITCH = {
  name:        "Range stitch",
  id:          ID,
  version:     1,
  firstOrder:  true,
  source:      "internal",
  tags:        ["stitch"],
  description: "Stitches a range of one layer's nails to a range of another's.",
  category:    "stitches",
  file:        "/ui/figures/figureRangeStitch.js",
  status:      "",
  hover:       "",
  background:  null,
  overlays:    [],
  transforms:  [],
  elements:    null,
  interactive: true,

  params: {
    layerA:   1,
    fromA:    0,
    toA:      100,
    layerB:   2,
    fromB:    0,
    toB:      100,
    lines:    60,
    reverse:  false,
    color:    "#0044cc",
    points:   []
  },

  controls: {
    layerA:  { widget: "range", label: "First layer",  min: 1, max: 16, step: 1, help: "The number of the layer whose nails the first end of each line is on." },
    fromA:   { widget: "range", label: "First from (%)", min: 0, max: 100, step: 1, help: "Where along the first layer's nails its range starts. A loop's range may start past its end, and run on round the start." },
    toA:     { widget: "range", label: "First to (%)",   min: 0, max: 100, step: 1, help: "Where along the first layer's nails its range ends." },
    layerB:  { widget: "range", label: "Second layer", min: 1, max: 16, step: 1, help: "The number of the layer whose nails the other end of each line is on. The same number as the first layer stitches two parts of one line." },
    fromB:   { widget: "range", label: "Second from (%)", min: 0, max: 100, step: 1, help: "Where along the second layer's nails its range starts." },
    toB:     { widget: "range", label: "Second to (%)",   min: 0, max: 100, step: 1, help: "Where along the second layer's nails its range ends." },
    lines:   { widget: "range", label: "Lines", min: 2, max: 400, step: 1, help: "How many lines are drawn between the two ranges, spaced evenly along both." },
    reverse: { widget: "checkbox", label: "Reverse", default: false, help: "Joins the start of the first range to the end of the second: crossed lines instead of a fan." },
    color:     { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },

  /* init: no handles; only the run of the layer's nails is not kept. */
  init() {
    this.elements = {};
  },

  /* update: nothing to keep in step. */
  update() {},

  /* draw: the lines from the first range to the second. */
  draw() {
    const p = this.params;
    if (!this.tabState) return;
    const a = nailsOfRange(this.tabState, this.layerIndex, p.layerA, p.fromA, p.toA);
    const b = nailsOfRange(this.tabState, this.layerIndex, p.layerB, p.fromB, p.toB);
    if (!a || !b) return;
    const count = Math.max(2, Math.round(Number(p.lines) || 2));
    const pairs = [];
    for (let k = 0; k < count; k++) {
      const u = k / (count - 1);
      pairs.push([pointAlongRun(a, u), pointAlongRun(b, p.reverse ? 1 - u : u)]);
    }
    drawPairs(pairs, p.color, p.lineWidth);
  }
};


/* nailsOfRange: the nails of layer number layerNumber (1 is the first) from one share of the way along them to
   another, in canvas space, or null when that layer is not there, is this one, is a range stitch, or has no line. */
function nailsOfRange(tabState, own, layerNumber, fromPct, toPct) {
  const index = Math.round(Number(layerNumber)) - 1;
  const layer = tabState.figure.layers[index];
  const instance = tabState.instances && tabState.instances[index];
  if (!layer || layer.deleted || !instance || index === own || instance.id === ID) return null;
  const arm = armsOf(instance)[0];
  if (!arm) return null;
  const from = arm.from ?? 0;
  const to   = arm.to ?? arm.steps;
  const nails = [];
  for (let i = from; i <= to; i++) nails.push(armPoint(arm, arm.steps ? i / arm.steps : 0, layer.transform || null));
  return nails.length < 2 ? null : rangeOfPoints(nails, fromPct, toPct, isClosed(arm));
} // end nailsOfRange


/* registerRangeStitch: adds the Range stitch object to the draw registry (for Figures only), once. */
export function registerRangeStitch() {
  if (!window.drawRegistry || window.drawRegistry[ID]) return;
  withStringThingDefaults(RANGE_STITCH.params, RANGE_STITCH.controls);
  window.drawRegistry[ID] = RANGE_STITCH;
} // end registerRangeStitch
