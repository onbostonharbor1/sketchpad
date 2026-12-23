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
     { n, kind: "anchored", layer, arm, f, x, y, dx, dy }
   f is the stored position: a fraction 0 to 1 along the arm (0 at its a end,
   1 at its b end). Its nail is f * steps (nailNumberOf). Changing the steps keeps the
   point at the same fraction, so it keeps its place along the line (Barry, 15 December).
     { n, kind: "handle",   layer, h, x, y, dx, dy }

     n        permanent number, taken from figure.nextPoint. Never
              reused, even after the point is deleted. Welds refer to
              points by it.
     layer    index into figure.layers (layer numbers never change).
     arm, i   an anchored point sits on nail i of an infrastructure
              line of its layer (arm id). i is the array position, kept
              as an integer: the point keeps its number when the object
              is moved or its end points are dragged. Its position is
              armPoint(arm, i / steps), recomputed on every redraw.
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
   so the same index i still picks out nail i). Its nails are the
   spots i / steps for i = from..to (figureNails.js). Stitch lines
   are not infrastructure and carry no points.

   A worked example: a Parabola with Steps 20 has two arms. Its arm2 runs
   from line2_pt1 (50, 350) to line2_pt2 (350, 350), steps 20, from 0 to
   20. Its nails are 21 spots, 15 px apart: nail 0, 1, 2 ... 20. A
   click at (262, 351) is nearest to nail 14 (x = 50 + 300 * 14 / 20
   = 260), so the green point is { arm: "arm2", f: 14 / 20 }. Drag
   line2_pt2 elsewhere and the point stays at fraction 14 / 20, nail 14.

   Phase 8: refreshPoints() removes an anchored point outright once its
   arm is gone or its i has fallen outside from..to (the object was
   replaced, or Trim Bottom / Shorten Top trimmed its spot away). A
   point that disappears this way leaves its weld, the same as
   deletePoint(). A welded one says so (20 December, worklist item 23):
   a note names the layer that lost its point and the layers it was
   welded to. Undo of the edit brings the point and the weld back.

   Exports:
     armsOf(instance)
     armPoint(arm, t, transform)
     nearestOnArm(arm, x, y, transform)
     runLengths(points), pointAtLength(points, t)   by length along a chain (TP3)
     addAnchoredPoint(figure, place)
     addHandlePoint(figure, layer, h, x, y)
     deletePoint(figure, n)
     refreshPoints(tabState)
     drawFigurePoints(tabState, { showAll, dimming })
     GREEN_RADIUS
     addBoxPoint(figure, layer, side, k)
     addEndPoint(figure, layer, e)
     wedgeEndAt(layer, e)
     magicDivisions(instance)
     syncMagicPoints(figure, layerIndex, instance)
   ============================================================ */

import { applyTransform } from "/draw/drawTransform.js";
import { boxPointAt, BOX_POINTS } from "./figureContainers.js";
import { removeFromWeld, weldOf } from "./figureWeldModel.js";
import { setting } from "/ui/settings.js";
import { uiState } from "/ui/uiState.js";
import { layerLabel, layerName } from "./figureModel.js";
import { showNotice } from "/ui/notice.js";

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
   Phase A1: a handle dropped on a template's outline holds at the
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

/* pointAtLength: interpolate along the polyline by cumulative distance. */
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
   place is { layer, arm, f, x, y }. Allocates the next number and
   adds the point. Returns the point.

   "figure.nextPoint++" uses the current value and then adds one, so
   the first point is 1, the next 2, and so on, never repeating.
   ============================================================ */
/* nailNumberOf(point, arm): the nail number of an anchored point on its arm (the nearest). */
export function nailNumberOf(point, arm) {
  return Math.round(point.f * arm.steps);
} // end nailNumberOf

const NAIL_REACH = 2;   // pixels: an anchored point this near a nail of its arm counts as being on that nail


/* fractionAfterStepsChange(tabState, p, arm, oldSteps, xform): where an anchored point goes when its arm's Steps
   change (worklist 27), as a fraction of the arm, or null when it stays where it is.
   A point that was on a nail of the old Steps (within NAIL_REACH pixels of it, however it was made: a click on a
   nail, a weld there, a crossing that happens to fall there) goes to the nearest nail of the new Steps. Any other
   point keeps its place. oldSteps is what the arm's Steps were at the last refresh (tabState.armSteps).
   While the figure is open the point's first nail is kept (tabState.nailHomes: its home fraction, and the fraction
   it was last set to). Each new Steps picks the nail nearest the home, so dragging the Steps slider down one step
   at a time does not walk the point along the line, and Steps back to what they were returns it. A point
   moved by anything else (a slide, an undo) no longer matches what was set, and starts again from where it is. */
function fractionAfterStepsChange(tabState, p, arm, oldSteps, xform) {
  if (!(arm.steps > 0)) return null;
  const homes  = tabState.nailHomes || (tabState.nailHomes = {});
  const kept   = homes[p.n];
  const judged = !!kept && Math.abs(kept.set - p.f) < 1e-12;    // still where the last change left it
  let home     = judged ? kept.home : null;
  if (!judged) {
    if (!(oldSteps > 0) || oldSteps === arm.steps) return null;  // Steps did not change: nothing to judge yet
    const oldNail = Math.round(p.f * oldSteps);
    const there   = armPoint(arm, oldNail / oldSteps, xform);
    const here    = armPoint(arm, p.f, xform);
    home = Math.hypot(there.x - here.x, there.y - here.y) <= NAIL_REACH ? oldNail / oldSteps : null;
  }
  if (home === null) {
    homes[p.n] = { home: null, set: p.f };                       // judged once: a place that is not a nail stays
    return null;
  }
  const to = Math.round(home * arm.steps) / arm.steps;
  homes[p.n] = { home, set: to };
  return to;
} // end fractionAfterStepsChange


/* addAnchoredPoint: keep an arm fraction so the point follows changes to the arm. */
export function addAnchoredPoint(figure, c) {

  const p = {
    n: figure.nextPoint++, kind: "anchored",
    layer: c.layer, arm: c.arm, f: c.f,
    x: c.x, y: c.y, dx: 0, dy: 0
  };
  figure.points.push(p);
  return p;

} // end addAnchoredPoint


/* ============================================================
   addHandlePoint(figure, layer, h, x, y)
   ------------------------------------------------------------
   A disc that rides on handle number h of the layer's object (see
   "h" in the header). x, y is where that handle is now, in canvas
   space. Returns the point.
   ============================================================ */
/* addBoxPoint(figure, layer, side, k): a point on a container's box (C-weld). Its
   position comes from the box (boxPointAt); refreshPoints renews it after a change. */
export function addBoxPoint(figure, layer, side, k) {
  const at = boxPointAt(figure.layers[layer] || {}, side, k);
  if (!at) return null;
  const p = { n: figure.nextPoint++, kind: "box", layer, side, k, x: at.x, y: at.y };
  figure.points.push(p);
  return p;
} // end addBoxPoint

/* addEndPoint(figure, layer, e): a point on end e (0 centre, 1 and 2 rim ends) of a wedge (item 38). Its place comes
   from the wedge (wedgeEndAt); refreshPoints renews it after a change. */
export function addEndPoint(figure, layer, e) {
  const at = wedgeEndAt(figure.layers[layer] || {}, e);
  if (!at) return null;
  const p = { n: figure.nextPoint++, kind: "end", layer, e, x: at.x, y: at.y };
  figure.points.push(p);
  return p;
} // end addEndPoint

/* wedgeEndAt(layer, e): end e of a wedge in figure coordinates (its transform applied), or null. */
export function wedgeEndAt(layer, e) {
  const end = layer.wedge?.ends?.[e];
  return end ? applyTransform(layer.transform || null, end) : null;
} // end wedgeEndAt

/* addHandlePoint: tie a persistent point number to a layer handle. */
export function addHandlePoint(figure, layer, h, x, y) {

  const p = { n: figure.nextPoint++, kind: "handle", layer, h, x, y, dx: 0, dy: 0 };
  figure.points.push(p);
  return p;

} // end addHandlePoint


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
/* ------------------------------------------------------------
   Magic points (19 December, worklist item 1). A rectangle or polygon has a
   "divisions" setting: each side (the segment between two corners, its handles)
   gets divisions-1 magic points, at fractions j/divisions along it (midpoint when
   divisions is 2, thirds at 3, and so on). A magic point is kind "magic": its
   side index, fraction f and divisions are stored, and its place is computed from
   the object's corners, so it follows the object when the object changes.
   Unwelded magic points that are no longer wanted are removed; a welded one stays.
   ------------------------------------------------------------ */

// The objects that have magic points. A saved object with no divisions setting gets the midpoint.
const DIVIDED_OBJECTS = ["rectangle", "polygon"];

/* magicDivisions(instance): the object's divisions setting, or 1 for none. */
export function magicDivisions(instance) {
  if (!instance || !(instance.container || DIVIDED_OBJECTS.includes(instance.id))) return 1;
  const raw = instance.params?.divisions;
  const n = raw === undefined ? 2 : Math.round(Number(raw));
  return Number.isFinite(n) && n > 1 ? n : 1;
} // end magicDivisions

/* syncMagicPoints(figure, layerIndex, instance): makes the layer's magic points match its divisions setting.
   Guides are left alone. Points are added with no place yet; refreshPoints places them. */
export function syncMagicPoints(figure, layerIndex, instance) {
  const layer = figure.layers[layerIndex];
  if (layer && layer.kind === "container") return syncBoxMagic(figure, layerIndex, layer, magicDivisions(instance));
  const corners = instance?.params?.points;
  const divisions = layer && layer.role !== "guide" && Array.isArray(corners) && corners.length >= 3
    ? magicDivisions(instance) : 1;
  const wanted = new Set();
  if (divisions > 1) {
    for (let side = 0; side < corners.length; side++) {
      for (let j = 1; j < divisions; j++) wanted.add(side + "/" + j + "/" + divisions);
    }
  }
  const have = new Set();
  for (const p of figure.points.filter((q) => q.kind === "magic" && q.layer === layerIndex)) {
    const key = p.side + "/" + p.j + "/" + p.div;
    if (wanted.has(key)) { have.add(key); continue; }
    if (!weldOf(figure, p.n)) figure.points = figure.points.filter((q) => q.n !== p.n);
  }
  for (const key of wanted) {
    if (have.has(key)) continue;
    const [side, j, div] = key.split("/").map(Number);
    figure.points.push({ n: figure.nextPoint++, kind: "magic", layer: layerIndex, side, j, div, f: j / div, x: 0, y: 0 });
  }
} // end syncMagicPoints

/* syncBoxMagic(figure, layerIndex, layer, divisions): a container's box has magic points too, on each of its four
   sides, at box places j/divisions along the side (a box point's place is one of its BOX_POINTS). A box magic point
   is a box point with magicDiv and magicJ. Only once the box has an extent. */
function syncBoxMagic(figure, layerIndex, layer, divisions) {
  const wanted = new Set();
  if (divisions > 1 && layer.extent && layer.role !== "guide") {
    for (let side = 0; side < 4; side++) {
      for (let j = 1; j < divisions; j++) wanted.add(side + "/" + j + "/" + divisions);
    }
  }
  const have = new Set();
  for (const p of figure.points.filter((q) => q.kind === "box" && q.layer === layerIndex && q.magicDiv)) {
    const key = p.side + "/" + p.magicJ + "/" + p.magicDiv;
    if (wanted.has(key)) { have.add(key); continue; }
    if (!weldOf(figure, p.n)) figure.points = figure.points.filter((q) => q.n !== p.n);
  }
  for (const key of wanted) {
    if (have.has(key)) continue;
    const [side, j, div] = key.split("/").map(Number);
    figure.points.push({ n: figure.nextPoint++, kind: "box", layer: layerIndex, side, k: Math.round(BOX_POINTS * j / div), magicDiv: div, magicJ: j, x: 0, y: 0 });
  }
} // end syncBoxMagic

/* magicSpot(instance, p, xform): where a magic point is now, in canvas space, or null if its side is gone. */
function magicSpot(instance, p, xform) {
  const corners = instance?.params?.points;
  if (!corners || !corners[p.side] || !corners[(p.side + 1) % corners.length]) return null;
  const a = applyTransform(xform, corners[p.side]);
  const b = applyTransform(xform, corners[(p.side + 1) % corners.length]);
  return { x: a.x + (b.x - a.x) * p.f, y: a.y + (b.y - a.y) * p.f };
} // end magicSpot

/* refreshPoints: recompute anchored point positions after a layer or transform changes. */
export function refreshPoints(tabState) {

  const instances = tabState.instances || [];
  const figure    = tabState.figure;
  const gone      = [];

  // The Steps of every arm at the last refresh, kept while the figure is open (not saved), so a change of Steps
  // can be told from a change of shape (fractionAfterStepsChange).
  const previousSteps = tabState.armSteps || {};
  const currentSteps  = {};     // filled below, only from the arms that carry a point

  figure.layers.forEach((layer, i) => syncMagicPoints(figure, i, instances[i]));

  for (const p of figure.points) {
    const xform = layerTransform(figure, p.layer);

    // A magic point on a side of a rectangle or polygon (19 December, worklist item 1).
    if (p.kind === "magic") {
      const spot = magicSpot(instances[p.layer], p, xform);
      if (!spot) { gone.push(p.n); continue; }
      p.x = spot.x;
      p.y = spot.y;
      continue;
    }

    // A point on a container's box (C-weld, 17 December): where that side point is now.
    if (p.kind === "box") {
      const bp = boxPointAt(figure.layers[p.layer] || {}, p.side, p.k);
      if (!bp) { gone.push(p.n); continue; }
      p.x = bp.x;
      p.y = bp.y;
      continue;
    }

    // An end of a wedge (item 38): where that end is now.
    if (p.kind === "end") {
      const at = wedgeEndAt(figure.layers[p.layer] || {}, p.e);
      if (!at) { gone.push(p.n); continue; }
      p.x = at.x;
      p.y = at.y;
      continue;
    }

    // A curve point (20 December) is kept by its place on the layer, so it follows the layer.
    if (p.kind === "envelope") {
      const at = applyTransform(xform, p.local);
      p.x = at.x;
      p.y = at.y;
      continue;
    }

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
    currentSteps[p.layer + ":" + p.arm] = arm.steps;

    // A point on a nail follows a change of Steps to the nearest nail; any other keeps its place (worklist 27).
    const movedTo = fractionAfterStepsChange(tabState, p, arm, previousSteps[p.layer + ":" + p.arm], xform);
    if (movedTo !== null) p.f = movedTo;

    // The point sits at fraction p.f of its arm; it is gone when its nail no longer exists.
    const nail = p.f * arm.steps;
    if (nail < arm.from - 1e-9 || nail > arm.to + 1e-9) { gone.push(p.n); continue; }

    const pt = armPoint(arm, p.f, xform);
    p.x = pt.x;
    p.y = pt.y;
  }

  tabState.armSteps = currentSteps;

  const lost = [];                     // one sentence per weld that loses a point
  for (const n of gone) {
    const weld = weldOf(figure, n);
    if (weld) lost.push(lostWeldSentence(figure, weld, n));
    removeFromWeld(figure, n);
    figure.points = figure.points.filter((p) => p.n !== n);
  }

  // Said only for the figure on screen: a thumbnail or another tab's figure is refreshed out of sight.
  const onScreen = uiState.figures.tabs[uiState.figures.activeSubtab] === tabState && !tabState.preview;
  if (lost.length && onScreen) showNotice(lost.join(" "), "news");

} // end refreshPoints


/* lostWeldSentence: what a weld losing point n says: the layer whose point is gone, and the
   layers it was welded to, each by its number (or letter) and name. */
function lostWeldSentence(figure, weld, n) {
  const named = (li) => layerLabel(figure, li) + " (" + layerName(figure, li) + ")";
  const lostLayer = weld.members.find((m) => m.n === n).layer;
  const others = [...new Set(weld.members.filter((m) => m.n !== n).map((m) => m.layer))];
  const othersText = others.length ? others.map(named).join(", ") : "itself";
  const ending = weld.members.length > 2 ? "the weld holds the rest." : "the weld is gone.";
  return "Layer " + named(lostLayer) + " lost its welded point (its arm or nail is gone), so it is no longer welded to layer " +
         othersText + "; " + ending + " Undo brings it back.";
} // end lostWeldSentence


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
    if ((p.kind !== "anchored" && p.kind !== "envelope" && p.kind !== "magic" && !(p.kind === "box" && p.magicDiv)) || weldOf(figure, p.n)) continue;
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
