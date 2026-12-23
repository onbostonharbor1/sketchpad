/* alignmentGrid.js
   ============================================================
   Figures Tab -- the Alignment Grid (a guide)
   ============================================================
   Role:
     A grid of lines over the whole canvas to line things up against
     (Barry, 2026-12-04; part of the original design, with the overlay
     manager). It is a guide like the guide rectangle: drawn in a light
     grey, never in Final or the nail image, and nothing attaches to it.
     It only pulls handles into place.

     Controls: horizontal spacing (between the vertical lines),
     vertical spacing (between the horizontal lines), rotation, and
     Snap: off, to the lines, or to the intersections. One handle, the
     origin, moves the grid; the grid turns about it.

   Snapping (snapToAlignmentGrid): while any handle of the figure is
   dragged, the place under the mouse is pulled onto the nearest grid
   line or intersection when it is within the weld snap radius
   (Commands > Weld snap radius). The interactor asks through the
   layer's snapPoint hook (figureLayers.js), so the handle lands where
   it is shown. Holding Shift drags freely. A weld or attach target
   near the mouse wins over the grid (figureWelds.js, hasWeldTargetNear),
   so a handle can still be dropped on a template lying under the grid.
   The arrow keys nudge without snapping.

   One grid per figure: Template... > Alignment grid shows and chooses
   the one already there (figureTemplates.js).

   Registry name alignmentGrid (permanent: saved figures name it).

   Exports:
     alignmentGrid                      the guide object
     snapToAlignmentGrid(tabState, at)  { x, y } in canvas space
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { drawState } from "/draw/drawState.js";
import { applyTransform, inverseTransform } from "/draw/drawTransform.js";
import { uiState } from "/ui/uiState.js";

const GRID_COLOR = "#a0a0a0";      // a light grey: it covers everything, and is dimmed further when another layer is chosen

/* pt: a plain copy of a point, so a handle never shares an object with a parameter. */
const pt = (p) => ({ x: p.x, y: p.y });


/* The grid's two directions for an angle in degrees: along (the
   direction of the horizontal lines) and across (of the vertical lines). */
function axesOf(angle) {
  const a = angle * Math.PI / 180;
  return { along: { x: Math.cos(a), y: Math.sin(a) }, across: { x: -Math.sin(a), y: Math.cos(a) } };
} // end axesOf


export const alignmentGrid = {
  name: "Alignment grid", id: "alignmentGrid", version: 1, template: true, category: "templates",
  alignmentGrid: true,      // weld targets and snapping leave this layer out
  description: "Lines over the whole canvas to line things up against. Handles dragged near a line or intersection snap to it; hold Shift to drag freely.",

  params: {
    origin:   { x: 400, y: 400 },
    spacingX: 50,              // between the vertical lines, in pixels
    spacingY: 50,              // between the horizontal lines, in pixels
    angle:    0,               // degrees, about the origin
    snap:     "intersections", // "off", "lines" or "intersections"
    color:    GRID_COLOR,
    points:   []
  },
  controls: {
    spacingX: { widget: "range", min: 5, max: 200, step: 1, label: "Horizontal spacing:" },
    spacingY: { widget: "range", min: 5, max: 200, step: 1, label: "Vertical spacing:" },
    angle:    { widget: "range", min: -90, max: 90, step: 1, label: "Rotation:" },
    snap: {
      widget: "select",
      label:  "Snap:",
      options: [
        { value: "intersections", label: "to intersections" },
        { value: "lines",         label: "to lines" },
        { value: "off",           label: "off" }
      ]
    },
    color: { widget: "colorPicker", label: "Color:" }
  },

  init() {
    const p = this.params;
    if (!p.points.length) p.points.push(pt(p.origin));
  },

  update() {
    this.params.origin = pt(this.params.points[0]);
  },

  // Lines far enough each way to cover the canvas, whatever the angle and
  // wherever the origin is: the canvas corners, taken into the layer's own
  // space and then measured along and across the grid, give the range.
  draw() {
    const p = this.params;
    const { along, across } = axesOf(p.angle);
    const W = drawState.canvasWidth, H = drawState.canvasHeight;
    let uMin = Infinity, uMax = -Infinity, vMin = Infinity, vMax = -Infinity;
    for (const [x, y] of [[0, 0], [W, 0], [W, H], [0, H]]) {
      const c = inverseTransform(drawState.transform, x, y);
      const dx = c.x - p.origin.x, dy = c.y - p.origin.y;
      const u = dx * along.x + dy * along.y, v = dx * across.x + dy * across.y;
      uMin = Math.min(uMin, u); uMax = Math.max(uMax, u);
      vMin = Math.min(vMin, v); vMax = Math.max(vMax, v);
    }
    const at = (u, v) => ({ x: p.origin.x + u * along.x + v * across.x, y: p.origin.y + u * along.y + v * across.y });
    // Vertical lines (constant u), then horizontal lines (constant v).
    for (let k = Math.ceil(uMin / p.spacingX); k * p.spacingX <= uMax; k++) {
      drawLine(at(k * p.spacingX, vMin), at(k * p.spacingX, vMax), p.color, k === 0 ? 1.5 : 0.75);
    }
    for (let k = Math.ceil(vMin / p.spacingY); k * p.spacingY <= vMax; k++) {
      drawLine(at(uMin, k * p.spacingY), at(uMax, k * p.spacingY), p.color, k === 0 ? 1.5 : 0.75);
    }
  }
};


/* ============================================================
   snapToAlignmentGrid(tabState, at)
   ------------------------------------------------------------
   at: a place in canvas space. Returns it pulled onto the figure's
   alignment grid when that is visible, snapping is on, and a line
   (or an intersection) is within the weld snap radius; otherwise
   returns it unchanged. Snapping to lines takes the nearer of the two
   nearest lines, or their intersection when both are within range.
   ============================================================ */
export function snapToAlignmentGrid(tabState, at) {
  const figure = tabState && tabState.figure;
  if (!figure) return at;
  const gi = figure.layers.findIndex((l) => l && !l.deleted && l.visible && l.id === "alignmentGrid");
  if (gi < 0) return at;
  const p = tabState.instances?.[gi]?.params;
  if (!p || p.snap === "off") return at;

  // Into the grid layer's own space, then along and across the grid.
  const xform = figure.layers[gi].transform || null;
  const o = inverseTransform(xform, at.x, at.y);
  const { along, across } = axesOf(p.angle);
  const dx = o.x - p.origin.x, dy = o.y - p.origin.y;
  const u = dx * along.x + dy * along.y, v = dx * across.x + dy * across.y;
  const uLine = Math.round(u / p.spacingX) * p.spacingX;
  const vLine = Math.round(v / p.spacingY) * p.spacingY;

  const radius = uiState.figures.snapRadius;
  let su = u, sv = v;
  if (p.snap === "intersections") {
    if (Math.hypot(u - uLine, v - vLine) > radius) return at;
    su = uLine; sv = vLine;
  } else {
    const nearU = Math.abs(u - uLine) <= radius, nearV = Math.abs(v - vLine) <= radius;
    if (!nearU && !nearV) return at;
    if (nearU) su = uLine;
    if (nearV) sv = vLine;
  }
  const snapped = { x: p.origin.x + su * along.x + sv * across.x, y: p.origin.y + su * along.y + sv * across.y };
  return applyTransform(xform, snapped);
} // end snapToAlignmentGrid

// end alignmentGrid.js
