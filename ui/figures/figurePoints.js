/* figurePoints.js
   ============================================================
   Figures Tab -- Points (data, refreshing, green points)
   ============================================================
   Role:
     The points of a figure: making, refreshing, deleting and drawing
     them. No event handling (that is figurePointer.js) and no layer
     drawing (figureDraw.js).

   What a point is (Phase A4, 2026-12-06): a place on one of a
   layer's lines. A point not in a weld is a green point, a marker
   Barry puts on a nail with a click (figurePointer.js); a point in a
   weld is one member of it, and the weld is drawn as one point
   (figureWeldMarks.js). Points off a line (the old free points) are
   gone, and so is points mode.

   Point record, in figure.points:
     { n, kind: "anchored", layer, arm, t, x, y, dx, dy }
     { n, kind: "handle",   layer, h, hname, x, y, dx, dy }

     n        permanent number, taken from figure.nextPoint. Never
              reused, even after the point is deleted. Welds refer to
              points by it.
     layer    index into figure.layers (layer numbers never change).
     arm, t   an anchored point sits on an infrastructure line of its
              layer (arm id) at fraction t of its length: t = i / steps
              for the line's i-th nail. It keeps that fraction when the
              object is moved or its step count changes, so a middle
              point stays in the middle (it may then sit between nails
              until it is next dragged or stepped).
     x, y     where the point is now, in canvas pixels, recomputed on
              every redraw (refreshPoints).
     h        a handle point only (Phase 8 next pass): it rides on its
              object's own handle number h (an index into params.points).
              Made when a handle is dropped on another handle and no nail
              sits under it, since a weld needs a point on each side. It
              disappears if the object no longer has handle h.
     dx, dy   label offsets from the numbered points of Phase 6b; always
              0, kept because the file format only gains fields.
   An older file may hold kind "free" (a point off any line) or a
   feature name (Phase 8b's magic points); refreshPoints drops free
   points and ignores feature.

   Layer transform (Phase 7b): a layer may carry layer.transform (see
   draw/drawTransform.js). Infrastructure arms come from the object in
   object space; every arm is mapped through the transform of its layer
   before a point is found or placed on it, so all point positions are
   in canvas space.

   Infrastructure: a registry object may define infrastructure(),
   returning arms. An arm is either { id, a, b, steps, from, to } (a
   straight run between two points) or { id, points, from, to } (an
   explicit array, for an arc or a ring of nodes; steps = points.length - 1
   so the same t = i/steps still picks out index i). Its nails are the
   spots t = i / steps for i = from..to (figureNails.js). Stitch lines
   are not infrastructure and carry no points.

   A worked example: a Parabola with Steps 20 has two arms. Its arm2 runs
   from line2_pt1 (50, 350) to line2_pt2 (350, 350), steps 20, from 0 to
   20. Its nails are 21 spots, 15 px apart: t = 0, 0.05, 0.10 ... 1.0. A
   click at (262, 351) is nearest to i = 14 (t = 0.7, x = 50 + 300 * 0.7
   = 260), so the green point is { arm: "arm2", t: 0.7 }. Drag
   line2_pt2 elsewhere and the point stays at 70% of the way along.

   Phase 8: refreshPoints() removes an anchored point outright once its
   arm is gone or its t has fallen outside from..to (the object was
   replaced, or Trim Bottom / Shorten Top trimmed its spot away). A
   point that disappears this way leaves its weld, the same as
   deletePoint().

   Exports:
     armsOf(instance)
     armPoint(arm, t, transform)
     nearestOnArm(arm, x, y, transform)
     runLengths(points), pointAtLength(points, t)   by length along a chain (TP3)
     addAnchoredPoint(figure, place)
     addHandlePoint(figure, layer, h, x, y, hname)
     handleNameOf(instance, h)
     deletePoint(figure, n)
     refreshPoints(tabState)
     drawFigurePoints(tabState, { showAll, dimming })
     GREEN_RADIUS
   ============================================================ */

import { applyTransform } from "/draw/drawTransform.js";
import { removeFromWeld, weldOf } from "./figureWeldModel.js";
import { setting } from "/ui/settings.js";

// A green point looks like a handle (interactor.js: radius 5, white rim),
// but green (Barry, 2026-12-05).
export const GREEN_RADIUS = 5;
const GREEN_COLOR  = "#1e9e3c";
const SELECT_GAP   = 4;     // the selected point's black ring, outside the dot
// Alpha for the green points of layers other than the chosen one, while
// editing. Layers themselves are dimmed harder (DIM_ALPHA in figureDraw.js).
const GREEN_DIM_ALPHA = () => setting("dimGreen");  // Utilities > Settings (S11); default 0.6


/* ------------------------------------------------------------
   armsOf(instance) -- infrastructure of one layer ([] if none)
   Exported for figureWelds.js (Phase 8), which has to look across an
   object's own other arms -- a Parabola's two corner handles, say --
   when a weld is made at a spot more than one arm touches.
   An object without infrastructure() simply has no arms, so no nails:
   nothing on it can be marked or welded except its handles (handle
   onto handle). Home > To Do lists the objects to check.
   ------------------------------------------------------------ */
export function armsOf(instance) {
  return (instance && typeof instance.infrastructure === "function")
    ? instance.infrastructure()
    : [];
} // end armsOf


// The point at fraction t along an arm, in canvas space. transform is the
// layer's transform, or null/undefined for none. Two arm shapes (Phase 7d):
// a straight run between a and b (the original shape), or an explicit
// points array for an arc or a ring of nodes -- t = i/steps still picks
// index i, since steps = points.length - 1 for that shape. Exported for
// figureWelds.js, same reason as armsOf() above.
//
// The straight case is ordinary linear interpolation: t = 0 is a, t = 1
// is b, t = 0.5 is halfway. Math.round in the array case guards against
// t * steps coming out as 6.999999 instead of 7.
export function armPoint(arm, t, transform) {
  let pt;
  if (arm.points && arm.byLength) {
    pt = pointAtLength(arm.points, t);          // TP3: a template span, t by length
  } else if (arm.points) {
    // A t between two nodes (a crossing, say: figureMagic.js) lies on the
    // straight run between them; a t on a node gives that node exactly.
    const f  = t * arm.steps;
    const i0 = Math.min(Math.max(Math.floor(f + 1e-9), 0), arm.points.length - 1);
    const fr = f - i0;
    const a  = arm.points[i0];
    const b  = arm.points[Math.min(i0 + 1, arm.points.length - 1)];
    pt = fr < 1e-9 ? a : { x: a.x + (b.x - a.x) * fr, y: a.y + (b.y - a.y) * fr };
  } else {
    pt = { x: arm.a.x + (arm.b.x - arm.a.x) * t, y: arm.a.y + (arm.b.y - arm.a.y) * t };
  }
  return applyTransform(transform, pt);
} // end armPoint


/* ------------------------------------------------------------
   nearestOnArm(arm, x, y, transform) -- the point of an arm nearest
   to (x, y), anywhere along it, not only at its step points. Returns
   { t, x, y, d } in canvas space (d: distance from (x, y)). Used by
   Phase A1: a handle dropped on a scaffold's outline holds at the
   nearest spot, and slides to the nearest spot as it is dragged.

   Each straight piece is checked in turn: the foot of the
   perpendicular from (x, y), kept within the piece's two ends. An arm
   of points is a chain of such pieces; t counts whole pieces plus the
   fraction of the last one, divided by steps, which is the same t
   armPoint() reads back.
   ------------------------------------------------------------ */
export function nearestOnArm(arm, x, y, transform) {
  const pieces = arm.points
    ? arm.points.slice(0, -1).map((p, i) => [p, arm.points[i + 1], i])
    : [[arm.a, arm.b, 0]];
  const count = arm.points ? arm.steps : 1;
  // TP3: on a template span t is the fraction of its length, not of its pieces.
  const lengths = arm.points && arm.byLength ? runLengths(arm.points) : null;
  let best = null;
  for (const [p0, p1, i] of pieces) {
    const a = applyTransform(transform, p0), b = applyTransform(transform, p1);
    const vx = b.x - a.x, vy = b.y - a.y;
    const len2 = vx * vx + vy * vy;
    let f = len2 > 0 ? ((x - a.x) * vx + (y - a.y) * vy) / len2 : 0;
    f = Math.min(1, Math.max(0, f));
    const px = a.x + vx * f, py = a.y + vy * f;
    const d = Math.hypot(px - x, py - y);
    const t = lengths ? (lengths.upTo[i] + f * (lengths.upTo[i + 1] - lengths.upTo[i])) / lengths.total
                      : (i + f) / count;
    if (!best || d < best.d) best = { t, x: px, y: py, d };
  }
  return best;
} // end nearestOnArm


/* ------------------------------------------------------------
   runLengths(points) -> { upTo, total }
   upTo[i] is the length of the chain of points from the first to point i;
   total the whole length. pointAtLength(points, t): the point a fraction t
   of the whole length along the chain (TP3: a template span's points and
   welds are placed by length, so they lie evenly round a circle and keep
   their place when the span's number of points changes).
   ------------------------------------------------------------ */
export function runLengths(points) {
  const upTo = [0];
  for (let i = 1; i < points.length; i++) {
    upTo.push(upTo[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  }
  return { upTo, total: upTo[upTo.length - 1] || 1 };
} // end runLengths

export function pointAtLength(points, t) {
  const { upTo, total } = runLengths(points);
  const want = Math.min(1, Math.max(0, t)) * total;
  let i = 1;
  while (i < points.length - 1 && upTo[i] < want) i++;
  const a = points[i - 1], b = points[i];
  const piece = upTo[i] - upTo[i - 1];
  const f = piece > 0 ? (want - upTo[i - 1]) / piece : 0;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
} // end pointAtLength


// The transform of layer number i of the figure, or null.
function layerTransform(figure, i) {
  return figure.layers[i]?.transform || null;
} // end layerTransform


/* ============================================================
   addAnchoredPoint(figure, place)
   ------------------------------------------------------------
   place is { layer, arm, t, x, y }. Allocates the next number and
   adds the point. Returns the point.

   "figure.nextPoint++" uses the current value and then adds one, so
   the first point is 1, the next 2, and so on, never repeating.
   ============================================================ */
export function addAnchoredPoint(figure, c) {

  const p = {
    n: figure.nextPoint++, kind: "anchored",
    layer: c.layer, arm: c.arm, t: c.t,
    x: c.x, y: c.y, dx: 0, dy: 0
  };
  figure.points.push(p);
  return p;

} // end addAnchoredPoint


/* ============================================================
   addHandlePoint(figure, layer, h, x, y, hname)
   ------------------------------------------------------------
   A disc that rides on handle number h of the layer's object (see
   "h" in the header). x, y is where that handle is now, in canvas
   space. Returns the point.
   ============================================================ */
export function addHandlePoint(figure, layer, h, x, y, hname) {

  const p = { n: figure.nextPoint++, kind: "handle", layer, h, hname: hname || "h" + h, x, y, dx: 0, dy: 0 };
  figure.points.push(p);
  return p;

} // end addHandlePoint


/* ============================================================
   handleNameOf(instance, h)
   ------------------------------------------------------------
   The name of handle number h, from the object's handleNames (a
   list, or a prefix such as "circle" for circle1, circle2 ...).
   Saved with a handle point so the file says which handle it rides
   on by name, not only by position. "h3" if the object names none.
   ============================================================ */
export function handleNameOf(instance, h) {
  const names = instance?.handleNames;
  if (Array.isArray(names) && names[h]) return names[h];
  if (typeof names === "string") return names + (h + 1);
  return "h" + h;
} // end handleNameOf


/* ============================================================
   deletePoint(figure, n)
   ------------------------------------------------------------
   Removes the point. Its number stays used: nextPoint never
   goes back. A welded point leaves its weld first (Phase 8).

   filter() builds a new array of every point except number n, and
   that new array replaces figure.points.
   ============================================================ */
export function deletePoint(figure, n) {

  removeFromWeld(figure, n);
  figure.points = figure.points.filter((p) => p.n !== n);

} // end deletePoint


/* ============================================================
   refreshPoints(tabState)
   ------------------------------------------------------------
   Recomputes where each anchored point is from its layer's
   current geometry, keeping its fraction t. Call after the layers
   have been updated and before drawing.

   Phase 8: an anchored point whose arm has gone (object replaced) or
   whose index has fallen outside the arm's current from..to (Trim
   Bottom/Shorten Top trimmed it away) disappears with it, leaving its
   weld the same way deletePoint does -- it no longer has a real place
   to be, so there is nothing to keep showing.

   Points to remove are collected in "gone" first and removed after
   the loop: removing entries from an array while walking through it
   would skip some.
   ============================================================ */
export function refreshPoints(tabState) {

  const instances = tabState.instances || [];
  const figure    = tabState.figure;
  const gone      = [];

  for (const p of figure.points) {
    const xform = layerTransform(figure, p.layer);

    // A free point (off any line) from an older file: points mode, which
    // made them, is gone (Phase A4), so it is dropped.
    if (p.kind !== "handle" && p.kind !== "anchored") { gone.push(p.n); continue; }

    // A handle point: wherever its handle is now (Phase 8 next pass).
    if (p.kind === "handle") {
      const hp = instances[p.layer]?.params?.points?.[p.h];
      if (!hp) { gone.push(p.n); continue; }
      const pt = applyTransform(xform, hp);
      p.x = pt.x;
      p.y = pt.y;
      continue;
    }

    // An anchored point: its arm, as the object is shaped right now.
    const arm = armsOf(instances[p.layer]).find((a) => a.id === p.arm);
    if (!arm) { gone.push(p.n); continue; }

    const i = Math.round(p.t * arm.steps);
    if (i < arm.from || i > arm.to) { gone.push(p.n); continue; }

    const pt = armPoint(arm, p.t, xform);
    p.x = pt.x;
    p.y = pt.y;
  }

  for (const n of gone) {
    removeFromWeld(figure, n);
    figure.points = figure.points.filter((p) => p.n !== n);
  }

} // end refreshPoints


/* ============================================================
   drawFigurePoints(tabState, { showAll, dimming })
   ------------------------------------------------------------
   Draws the green points on the main canvas: every anchored point
   that is in no weld (a welded one is part of its weld's disc,
   figureWeldMarks.js). A green point of a hidden layer is left out
   unless showAll; while dimming, those of layers other than the
   chosen one are fainter. The selected one gets a black ring, as a
   selected handle does.

   Drawing a circle on a canvas: beginPath() starts a shape,
   arc(x, y, r, start, end) traces it (0 to 2 pi radians is a full
   circle), fill() paints the inside, stroke() the outline.
   ============================================================ */
export function drawFigurePoints(tabState, { showAll = false, dimming = false } = {}) {

  const figure = tabState.figure;

  ctx.save();

  for (const p of figure.points) {
    if (p.kind !== "anchored" || weldOf(figure, p.n)) continue;
    const layer = figure.layers[p.layer];
    if (!layer || layer.deleted) continue;
    if (!layer.visible && !showAll) continue;

    ctx.globalAlpha = (dimming && p.layer !== figure.activeLayer) ? GREEN_DIM_ALPHA() : 1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, GREEN_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle   = GREEN_COLOR;
    ctx.fill();
    ctx.lineWidth   = 1.5;
    ctx.strokeStyle = "white";
    ctx.stroke();

    if (p.n === tabState.selectedPoint) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, GREEN_RADIUS + SELECT_GAP, 0, Math.PI * 2);
      ctx.lineWidth   = 1.5;
      ctx.strokeStyle = "black";
      ctx.stroke();
    }
  }

  ctx.restore();

} // end drawFigurePoints

// end figurePoints.js
