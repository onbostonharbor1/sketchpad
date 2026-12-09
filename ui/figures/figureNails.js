/* figureNails.js
   ============================================================
   Figures Tab -- The Points Along a Layer's Lines (Phase A4)
   ============================================================
   Role:
     Finding places on the layers' lines: the nail nearest the mouse,
     the line nearest the mouse, and the next nail along a line. No
     drawing and no mouse events; figurePointer.js and figureWelds.js
     use these.

   Words: a layer's lines are its infrastructure arms (figurePoints.js
   armsOf). A line's nails are its evenly spaced points, i = from..to,
   at t = i / steps: the places where stitch lines end and nails go in
   (Barry uses "nail" and "point" for the same thing). Green points and
   weld points sit only on nails.

   Rings: an arm made of a list of points whose last point is its
   first (a circle's rim, a node ring) is closed. Stepping along it
   wraps round from the last nail to the first; an open line stops at
   its ends. On a closed arm, nail i = steps is the same spot as
   nail 0, so stepping uses 0 .. steps - 1.

   "Top first": the chosen layer, then the others in drawOrder, top of
   the stack first, visible and not deleted. Where two layers have
   something at the same spot, the one earlier in that order wins.

   Exports:
     layersTopFirst(tabState)
     nailOf(arm, i, transform)
     isClosed(arm)
     nearestNailOnArm(arm, x, y, transform)
     nailIndexNear(arm, t)
     nearestNail(tabState, x, y, radius)
     linesNear(tabState, x, y, radius)
     stepAlong(arm, i, transform, vx, vy)
     nailsAt(tabState, layerIndex, x, y)
     snapToTemplates(tabState, layerIndex, at)
   ============================================================ */

import { armsOf, armPoint, nearestOnArm } from "./figurePoints.js";
import { uiState } from "/ui/uiState.js";

const SAME_SPOT = 0.5;   // canvas pixels: two places this close are the same spot


/* ------------------------------------------------------------
   layersTopFirst(tabState)
   The layer indices to search, top first (see the header). The
   alignment grid is left out: it is something to snap to, not a
   line to mark or weld.
   ------------------------------------------------------------ */
export function layersTopFirst(tabState) {
  const figure    = tabState.figure;
  const instances = tabState.instances || [];
  const usable    = (i) => {
    const layer = figure.layers[i];
    return layer && !layer.deleted && layer.visible && instances[i] && !instances[i].alignmentGrid;
  };
  const active = figure.activeLayer;
  const order  = [active, ...figure.drawOrder.filter((i) => i !== active)];
  return order.filter(usable);
} // end layersTopFirst


/* nailOf: where nail i of an arm is, in canvas space. */
export function nailOf(arm, i, transform) {
  return armPoint(arm, i / arm.steps, transform);
} // end nailOf


/* isClosed: true for a ring, whose last point is its first. */
export function isClosed(arm) {
  if (!arm.points || arm.points.length < 3) return false;
  const a = arm.points[0], b = arm.points[arm.points.length - 1];
  return Math.hypot(a.x - b.x, a.y - b.y) < 1e-6;
} // end isClosed


/* nailIndexNear: the nail index nearest a fraction t along the arm (a point
   left between nails by a step-count change counts as on the nearer one). */
export function nailIndexNear(arm, t) {
  const i = Math.round(t * arm.steps);
  return Math.min(arm.to, Math.max(arm.from, i));
} // end nailIndexNear


/* ------------------------------------------------------------
   nearestNailOnArm(arm, x, y, transform)
   The nail of this arm nearest (x, y), however far: { i, t, x, y, d }.
   Used while dragging along a line, where the mouse may wander off it.
   ------------------------------------------------------------ */
export function nearestNailOnArm(arm, x, y, transform) {
  let best = null;
  for (let i = arm.from; i <= arm.to; i++) {
    const pt = nailOf(arm, i, transform);
    const d  = Math.hypot(pt.x - x, pt.y - y);
    if (!best || d < best.d) best = { i, t: i / arm.steps, x: pt.x, y: pt.y, d };
  }
  return best;
} // end nearestNailOnArm


/* ============================================================
   nearestNail(tabState, x, y, radius)
   ------------------------------------------------------------
   The nail of any usable layer nearest (x, y) within radius, or
   null: { layer, arm, i, t, x, y, d }, arm being the arm object.
   Layers are searched top first and only a strictly nearer nail
   replaces one already found, so at a shared spot the top layer wins.
   ============================================================ */
export function nearestNail(tabState, x, y, radius) {
  const figure    = tabState.figure;
  const instances = tabState.instances || [];
  let best = null;
  for (const li of layersTopFirst(tabState)) {
    const xform = figure.layers[li].transform || null;
    for (const arm of armsOf(instances[li])) {
      for (let i = arm.from; i <= arm.to; i++) {
        const pt = nailOf(arm, i, xform);
        const d  = Math.hypot(pt.x - x, pt.y - y);
        if (d <= radius && (!best || d < best.d)) best = { layer: li, arm, i, t: i / arm.steps, x: pt.x, y: pt.y, d };
      }
    }
  }
  return best;
} // end nearestNail


/* ============================================================
   linesNear(tabState, x, y, radius)
   ------------------------------------------------------------
   For a right-click weld: every usable layer one of whose lines
   passes within radius of (x, y), top first, each with its nearest
   such line: [{ layer, arm, d }]. Guides are left out: they are
   lines to draw against, never welded to.
   ============================================================ */
export function linesNear(tabState, x, y, radius) {
  const figure    = tabState.figure;
  const instances = tabState.instances || [];
  const found = [];
  for (const li of layersTopFirst(tabState)) {
    if (figure.layers[li].role === "guide") continue;
    const xform = figure.layers[li].transform || null;
    let best = null;
    for (const arm of armsOf(instances[li])) {
      const near = nearestOnArm(arm, x, y, xform);
      if (near && near.d <= radius && (!best || near.d < best.d)) best = { layer: li, arm, d: near.d };
    }
    if (best) found.push(best);
  }
  return found;
} // end linesNear


/* ------------------------------------------------------------
   neighbours(arm, i)
   The nail indices either side of nail i: [before, after], either
   null at the end of an open line. A ring wraps round.
   ------------------------------------------------------------ */
function neighbours(arm, i) {
  if (isClosed(arm)) {
    const n = arm.steps;              // nails 0 .. n-1; nail n is nail 0 again
    const k = ((i % n) + n) % n;      // the remainder, kept from going negative
    return [(k - 1 + n) % n, (k + 1) % n];
  }
  return [i > arm.from ? i - 1 : null, i < arm.to ? i + 1 : null];
} // end neighbours


/* ============================================================
   stepAlong(arm, i, transform, vx, vy)
   ------------------------------------------------------------
   The neighbouring nail of nail i that lies in the direction
   (vx, vy) -- an arrow key, or the way the mouse is going -- or null
   if neither does. "Lies in the direction": of the two neighbours,
   the one whose direction from nail i is closest to (vx, vy), as long
   as it is within about 80 degrees of it (the cosine of the angle
   between them, worked out with the dot product, is above 0.15).
   Returns { i, score }: score is that cosine, 1 for dead ahead, which
   lets a caller pick the best of several lines.
   ============================================================ */
export function stepAlong(arm, i, transform, vx, vy) {
  const len = Math.hypot(vx, vy);
  if (len === 0) return null;
  const here = nailOf(arm, i, transform);
  let best = null;
  for (const j of neighbours(arm, i)) {
    if (j === null) continue;
    const there = nailOf(arm, j, transform);
    const dx = there.x - here.x, dy = there.y - here.y;
    const dl = Math.hypot(dx, dy);
    if (dl === 0) continue;
    const score = (dx * vx + dy * vy) / (dl * len);
    if (score > 0.15 && (!best || score > best.score)) best = { i: j, score };
  }
  return best;
} // end stepAlong


/* ============================================================
   nailsAt(tabState, layerIndex, x, y)
   ------------------------------------------------------------
   Every arm of the layer that has a nail on the spot (x, y), with
   that nail: [{ arm, i }]. A weld point at a Parabola's corner is on
   two arms (the end of one, the start of the other), so a drag from
   it can go along either.
   ============================================================ */
export function nailsAt(tabState, layerIndex, x, y) {
  const figure = tabState.figure;
  const xform  = figure.layers[layerIndex]?.transform || null;
  const out = [];
  for (const arm of armsOf(tabState.instances?.[layerIndex])) {
    for (let i = arm.from; i <= arm.to; i++) {
      const pt = nailOf(arm, i, xform);
      if (Math.hypot(pt.x - x, pt.y - y) <= SAME_SPOT) { out.push({ arm, i }); break; }
    }
  }
  return out;
} // end nailsAt

/* ============================================================
   snapToTemplates(tabState, layerIndex, at) -> { x, y } or null
   ------------------------------------------------------------
   TP3 (Barry, 9 December): a handle dragged near a template (a guide
   or a weld template) jumps to the template's nearest point. It only
   moves the handle; welding stays a right-click. How it jumps follows
   the alignment grid's Snap setting when the figure has a grid
   (intersections: to points; lines: anywhere on a span; off: not at
   all); with no grid it jumps to points. Within the weld snap radius
   (Figures Commands > Weld snap radius). layerIndex is the layer whose
   handle is dragged; its own template points are left out.
   ============================================================ */
export function snapToTemplates(tabState, layerIndex, at) {
  const figure = tabState?.figure;
  if (!figure) return null;
  const grid = figure.layers.findIndex((l) => l && !l.deleted && l.visible && l.id === "alignmentGrid");
  const gridSnap = grid >= 0 ? tabState.instances?.[grid]?.params?.snap : null;
  const mode = gridSnap === "off" ? "off" : gridSnap === "lines" ? "lines" : "points";
  if (mode === "off") return null;

  const radius = uiState.figures.snapRadius;
  let best = null;
  for (const li of layersTopFirst(tabState)) {
    const role = figure.layers[li].role;
    if (li === layerIndex || (role !== "guide" && role !== "scaffold")) continue;
    const xform = figure.layers[li].transform || null;
    for (const arm of armsOf(tabState.instances[li])) {
      const spot = mode === "points" ? nearestNailOnArm(arm, at.x, at.y, xform) : nearestOnArm(arm, at.x, at.y, xform);
      if (spot && spot.d <= radius && (!best || spot.d < best.d)) best = spot;
    }
  }
  return best ? { x: best.x, y: best.y } : null;
} // end snapToTemplates

// end figureNails.js
