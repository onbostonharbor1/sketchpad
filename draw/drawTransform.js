/* draw/drawTransform.js
   ============================================================
   The layer transform: object space to canvas space
   ============================================================
   Role:
     In a figure every layer can be moved and rotated without touching the
     object's own numbers. An object keeps drawing in "object space" (its
     own coordinates); the layer's transform turns those into canvas
     coordinates. No canvas operations (ctx.translate, ctx.rotate) are used.

   A transform is a plain object:  { angle, tx, ty, scale, m }
     angle  rotation in radians
     tx, ty offset in canvas pixels
     scale  size, 1 = as drawn (S41, 7 December: a corner of the bounding
            box resizes the layer). A transform without scale means 1, so
            figures saved before it open unchanged.
     m      only on a stretched or slanted layer (TP1, 9 December):
            { a, b, c, d }, the whole of the turn, size and stretch as four
            numbers, and then angle and scale are only a reading of it
            (kept so older code and the file check still find them):
              canvas x = a * x + c * y + tx
              canvas y = b * x + d * y + ty
            A layer that is only turned and sized has no m, so its file is
            as before.
   canvas point = rotate(object point * scale, angle) + (tx, ty)

   Every change to a layer (move, turn, size, stretch) is one "map" of the
   canvas: a map is { a, b, c, d, e, f }, canvas point p going to
     x' = a * p.x + c * p.y + e
     y' = b * p.x + d * p.y + f
   mapTransform(map, t) is the layer's transform after the map: the map
   applied to everything the layer draws. Several layers given the same
   map keep every weld among them (TP1, transform a set of layers), and
   a template's attached layers ride it that way (TP2).
   The identity transform is { angle: 0, tx: 0, ty: 0 }. A missing (null or
   undefined) transform means the identity, so the Draw tab never has to
   know about any of this.

   Two pieces of drawState are involved (declared in drawState.js):
     drawState.transform  the transform of the layer being drawn, or null.
                          drawLine and mapPoint apply it.
     drawState.bounds     { minX, minY, maxX, maxY } of everything drawn in
                          object space, or null. drawLine fills it in so a
                          layer's centroid and bounding box can be found.
   Figure code sets both before a layer draws and clears them after.

   Why object space at all:
     A Line's handles say points[0] = (200, 200). If the layer is moved 100 px
     right, the handle should still say (200, 200), so the object's own
     sliders, steps and handle logic never need to know it was moved.
     Only the layer's transform changes, to tx = 100. Everything that
     shows, hits or drags a handle or disc goes through the same transform
     (interactor.js through getTransform, figurePoints.js through
     armPoint), so what you see and what you grab always agree.

   A worked example, a quarter turn and a shift:
     t = { angle: Math.PI / 2, tx: 300, ty: 100 }     (90 degrees)
     object point (10, 0):
       rotate 90 degrees  -> (0, 10)      cos = 0, sin = 1:
                                          x' = 0*10 - 1*0 = 0
                                          y' = 1*10 + 0*0 = 10
       then add (tx, ty)  -> (300, 110)
     canvas y grows downward, so a positive angle turns clockwise on
     screen.

   Exports:
     newTransform()                        the identity transform
     applyTransform(t, pt)                 object point to canvas point
     inverseTransform(t, x, y)             canvas point to object point
     translateTransform(t, dx, dy)         a copy moved by (dx, dy) canvas px
     rotateTransformAbout(t, cx, cy, d)    a copy turned by d radians about
                                           the canvas point (cx, cy)
     scaleTransformAbout(t, cx, cy, f)     a copy made f times the size about
                                           the canvas point (cx, cy) (S41)
     mapTransform(map, t)                  the transform after a canvas map (TP1)
     linearOf(t)                           { a, b, c, d } of a transform (TP1)
     applyMap(map, pt)                     a canvas point through a map
     mapAbout(cx, cy, L)                   a map doing L = { a, b, c, d } about (cx, cy)
     stretchMap(cx, cy, ux, uy, f)         a stretch by f along the direction
                                           (ux, uy) through (cx, cy)
     mapFromThree(from, to)                the map sending three points to three
                                           others (TP2), or null when they line up
     fitMap(from, to)                      the best map for two lists of points, and
                                           how far it misses (TP2)
     mapPoint(pt)                          applyTransform with drawState.transform
     newBounds()                           an empty bounds object
     noteBounds(pt)                        grow drawState.bounds to include pt
   ============================================================ */

import { drawState } from "./drawState.js";


// A fresh identity transform: no turn, no shift. A new object each call,
// so two layers never share (and so never jointly change) one transform.
export function newTransform() {
  return { angle: 0, tx: 0, ty: 0 };
} // end newTransform


/* ------------------------------------------------------------
   applyTransform(t, pt) -> { x, y }
   Object space to canvas space: turn about the object-space origin
   (0, 0) by t.angle, then shift by (t.tx, t.ty). This is the standard
   2-D rotation:
       x' = cos * x - sin * y
       y' = sin * x + cos * y
   Always returns a new object; pt is never changed.
   ------------------------------------------------------------ */
export function applyTransform(t, pt) {

  if (!t) return { x: pt.x, y: pt.y };     // no transform: the identity

  const L = linearOf(t);                   // the turn, size and stretch
  return {
    x: L.a * pt.x + L.c * pt.y + t.tx,
    y: L.b * pt.x + L.d * pt.y + t.ty
  };

} // end applyTransform


/* ------------------------------------------------------------
   inverseTransform(t, x, y) -> { x, y }
   The object point that the transform sends to canvas point (x, y).
   Undoes applyTransform in reverse order: first take the shift off,
   then turn back by -angle (cos(-a) = cos a, sin(-a) = -sin a, which
   is where the signs below come from). Used whenever a mouse position
   (canvas space) has to become an object's own coordinates: dragging
   a handle, placing or dragging a free disc.
   ------------------------------------------------------------ */
export function inverseTransform(t, x, y) {

  if (!t) return { x, y };

  // The four numbers undone: for a turn this is turning back by -angle;
  // in general it is the 2 x 2 inverse, which divides by the determinant
  // (det, never 0 for a layer that still has some size; if it is 0 the answer is guarded below).
  const L   = linearOf(t);
  const det = L.a * L.d - L.b * L.c;
  const ux  = x - t.tx;         // shift taken off
  const uy  = y - t.ty;
  // A layer squeezed flat (a map fitted to a collapsed frame) has no inverse. The point comes back with only the shift
  // taken off, so what follows has finite numbers to work with, not NaN or Infinity (23 December, review).
  if (!Number.isFinite(det) || Math.abs(det) < 1e-12) return { x: ux, y: uy };
  return {
    x: ( L.d * ux - L.c * uy) / det,
    y: (-L.b * ux + L.a * uy) / det
  };

} // end inverseTransform


/* ------------------------------------------------------------
   translateTransform(t, dx, dy) -> a new transform
   The same transform, moved (dx, dy) canvas pixels. The angle is
   untouched: moving never turns. t may be null (the identity).
   ------------------------------------------------------------ */
export function translateTransform(t, dx, dy) {

  const from = t || newTransform();
  // A scale (S41) or m (TP1) is carried over only if there is one, so a
  // transform that was never resized keeps its old three fields.
  return { ...from, tx: from.tx + dx, ty: from.ty + dy };

} // end translateTransform


/* ------------------------------------------------------------
   rotateTransformAbout(t, cx, cy, d) -> a new transform
   Turns the whole picture by d radians about the canvas point (cx, cy).
   A canvas point p goes to  c + R(d) * (p - c); applying that to
   R(angle) * object + (tx, ty) gives the new angle and offset below.

   In words: the angles add (angle + d), and the old shift (tx, ty),
   measured from the pivot (rx, ry), is itself turned by d about the
   pivot. The figure's centroid drag (figureCentroid.js) uses this with
   the pivot at the layer's centroid, so the layer turns in place.
   ------------------------------------------------------------ */
export function rotateTransformAbout(t, cx, cy, d) {

  const c = Math.cos(d);
  const s = Math.sin(d);
  return mapTransform(mapAbout(cx, cy, { a: c, b: s, c: -s, d: c }), t);

} // end rotateTransformAbout


/* ------------------------------------------------------------
   scaleTransformAbout(t, cx, cy, f) -> a new transform
   Makes the whole picture f times the size about the canvas point
   (cx, cy) (S41). A canvas point p goes to c + f (p - c); applied to
   R(angle) * scale * object + (tx, ty), the scale multiplies by f and
   the shift, measured from the pivot, is stretched by f. The angle is
   untouched. The bounding box's corners (figureCentroid.js) use it with
   the pivot at the layer's centroid, so the layer grows in place.
   ------------------------------------------------------------ */
export function scaleTransformAbout(t, cx, cy, f) {

  return mapTransform(mapAbout(cx, cy, { a: f, b: 0, c: 0, d: f }), t);

} // end scaleTransformAbout


/* ------------------------------------------------------------
   linearOf(t) -> { a, b, c, d }
   The turn, size and stretch of a transform as four numbers (see the
   header). A transform with m has them already; one without is a turn
   by angle and a size, which is
       a =  cos * scale    c = -sin * scale
       b =  sin * scale    d =  cos * scale
   ------------------------------------------------------------ */
export function linearOf(t) {

  if (!t) return { a: 1, b: 0, c: 0, d: 1 };
  if (t.m) return t.m;
  const k = t.scale ?? 1;
  const c = Math.cos(t.angle) * k;
  const s = Math.sin(t.angle) * k;
  return { a: c, b: s, c: -s, d: c };

} // end linearOf


/* ------------------------------------------------------------
   mapTransform(map, t) -> a new transform
   The layer's transform after the canvas map (header): first the layer's
   own transform, then the map. The four numbers multiply (map times
   layer) and the shift goes through the map.
   When the result is still only a turn and a size (a = d, b = -c, the
   usual case: a move, a turn, a corner resize) it is written as angle
   and scale with no m, so a file only gains m once a layer really is
   stretched or slanted.
   ------------------------------------------------------------ */
export function mapTransform(map, t) {

  const from = t || newTransform();
  const L = linearOf(from);
  const n = {                            // map times layer
    a: map.a * L.a + map.c * L.b,
    b: map.b * L.a + map.d * L.b,
    c: map.a * L.c + map.c * L.d,
    d: map.b * L.c + map.d * L.d
  };
  const tx = map.a * from.tx + map.c * from.ty + map.e;
  const ty = map.b * from.tx + map.d * from.ty + map.f;
  return transformFromLinear(n, tx, ty, from.scale !== undefined || !!from.m);

} // end mapTransform


/* transformFromLinear(L, tx, ty, keepScale): a transform from the four
   numbers. A turn and a size only (to a millionth) becomes { angle, tx,
   ty, scale }, the scale left out when it is 1 and the old transform had
   none; anything else keeps m, with angle and scale as a reading of it. */
function transformFromLinear(L, tx, ty, keepScale) {

  const angle = Math.atan2(L.b, L.a);
  const scale = Math.hypot(L.a, L.b);
  const turnAndSize = Math.abs(L.a - L.d) < 1e-6 && Math.abs(L.b + L.c) < 1e-6;
  if (turnAndSize) {
    const t = { angle, tx, ty };
    if (keepScale || Math.abs(scale - 1) > 1e-9) t.scale = scale;
    return t;
  }
  return { angle, tx, ty, scale, m: { a: L.a, b: L.b, c: L.c, d: L.d } };

} // end transformFromLinear


/* applyMap(map, pt): a canvas point through a map. */
export function applyMap(map, pt) {
  return { x: map.a * pt.x + map.c * pt.y + map.e, y: map.b * pt.x + map.d * pt.y + map.f };
} // end applyMap


/* mapAbout(cx, cy, L): the map doing the four numbers L about the canvas
   point (cx, cy), which stays where it is:  p -> c + L (p - c). */
export function mapAbout(cx, cy, L) {
  return { a: L.a, b: L.b, c: L.c, d: L.d,
           e: cx - (L.a * cx + L.c * cy),
           f: cy - (L.b * cx + L.d * cy) };
} // end mapAbout


/* ------------------------------------------------------------
   stretchMap(cx, cy, ux, uy, f) -> a map
   A stretch by f along the direction (ux, uy) (a unit vector), through
   (cx, cy): distances along that direction are multiplied by f, distances
   across it stay. A box side's square in figureCentroid.js uses it with
   the direction from the centroid to that side. The four numbers are
   I + (f - 1) u u^T:
       a = 1 + (f - 1) ux ux    c = (f - 1) ux uy
       b = (f - 1) ux uy        d = 1 + (f - 1) uy uy
   ------------------------------------------------------------ */
export function stretchMap(cx, cy, ux, uy, f) {
  const g = f - 1;
  return mapAbout(cx, cy, { a: 1 + g * ux * ux, b: g * ux * uy, c: g * ux * uy, d: 1 + g * uy * uy });
} // end stretchMap


/* ------------------------------------------------------------
   mapFromThree(from, to) -> a map, or null
   The one map sending the three canvas points from[0..2] to to[0..2]
   (TP2: a frame's corners before and after an edit). Solved as two small
   sets of three equations (one for x', one for y') by Cramer's rule. If
   the three starting points lie on one line there is no single answer,
   and null is returned.
   ------------------------------------------------------------ */
export function mapFromThree(from, to) {

  const [p, q, r] = from;
  const det = (q.x - p.x) * (r.y - p.y) - (r.x - p.x) * (q.y - p.y);
  if (Math.abs(det) < 1e-9) return null;

  // In terms of the moves from p: (q - p) goes to (q' - p'), (r - p) to (r' - p').
  const solve = (dq, dr) => ({
    u: (dq * (r.y - p.y) - dr * (q.y - p.y)) / det,     // the coefficient of x
    v: ((q.x - p.x) * dr - (r.x - p.x) * dq) / det      // the coefficient of y
  });
  const X = solve(to[1].x - to[0].x, to[2].x - to[0].x);
  const Y = solve(to[1].y - to[0].y, to[2].y - to[0].y);
  return { a: X.u, c: X.v, b: Y.u, d: Y.v,
           e: to[0].x - (X.u * p.x + X.v * p.y),
           f: to[0].y - (Y.u * p.x + Y.v * p.y) };

} // end mapFromThree


/* ------------------------------------------------------------
   fitMap(from, to) -> { map, worst } or null
   The map that best sends the points from[i] to to[i] (TP2: a frame's
   handles before and after an edit), and worst, the largest distance in
   pixels between where the map puts a point and where it really went.
   A worst near 0 means the edit was one map (a move, turn, size or
   stretch); a large one means the shape changed in a way no single map
   can (one free corner of a polygon dragged).
     one point:     a move
     two points:    a move, turn and size that takes the two ends there
     three or more: the best map by least squares (the sum of the squared
                    misses is as small as it can be), from the three
                    "normal equations" for x' and the three for y'
   null when the lists differ in length or are empty.
   ------------------------------------------------------------ */
export function fitMap(from, to) {

  const n = from.length;
  if (!n || n !== to.length) return null;
  let map;
  if (n === 1) {
    map = { a: 1, b: 0, c: 0, d: 1, e: to[0].x - from[0].x, f: to[0].y - from[0].y };
  } else if (n === 2) {
    // As complex numbers: (to1 - to0) = k (from1 - from0), k = a turn and a size.
    const ux = from[1].x - from[0].x, uy = from[1].y - from[0].y;
    const vx = to[1].x - to[0].x,     vy = to[1].y - to[0].y;
    const den = ux * ux + uy * uy;
    if (den < 1e-12) return null;
    const kr = (vx * ux + vy * uy) / den, ki = (vy * ux - vx * uy) / den;
    const L = { a: kr, b: ki, c: -ki, d: kr };
    map = { ...L, e: to[0].x - (L.a * from[0].x + L.c * from[0].y),
                  f: to[0].y - (L.b * from[0].x + L.d * from[0].y) };
  } else {
    // Least squares about the middle of the from points, so that where the figure sits on the canvas makes no
    // difference: [Sxx Sxy; Sxy Syy] [a c] = [SxX SyX], the same for Y, then the shift from the two middles.
    const mid = (list, key) => list.reduce((sum, p) => sum + p[key], 0) / n;
    const mx = mid(from, "x"), my = mid(from, "y"), MX = mid(to, "x"), MY = mid(to, "y");
    let Sxx = 0, Sxy = 0, Syy = 0, SxX = 0, SyX = 0, SxY = 0, SyY = 0;
    for (let i = 0; i < n; i++) {
      const x = from[i].x - mx, y = from[i].y - my, X = to[i].x - MX, Y = to[i].y - MY;
      Sxx += x * x; Sxy += x * y; Syy += y * y;
      SxX += x * X; SyX += y * X;
      SxY += x * Y; SyY += y * Y;
    }
    // No inverse when the points all lie on one line; judged against their spread, not a fixed number.
    const D = Sxx * Syy - Sxy * Sxy;
    if (!(D > 1e-9 * (Sxx + Syy) ** 2)) return null;
    const a = (SxX * Syy - SyX * Sxy) / D, c = (SyX * Sxx - SxX * Sxy) / D;
    const b = (SxY * Syy - SyY * Sxy) / D, d = (SyY * Sxx - SxY * Sxy) / D;
    map = { a, b, c, d, e: MX - (a * mx + c * my), f: MY - (b * mx + d * my) };
  }
  let worst = 0;
  for (let i = 0; i < n; i++) {
    const q = applyMap(map, from[i]);
    worst = Math.max(worst, Math.hypot(q.x - to[i].x, q.y - to[i].y));
  }
  return { map, worst };

} // end fitMap



/* ------------------------------------------------------------
   mapPoint(pt): the point as drawn, using the transform of the layer
   being drawn (drawState.transform).
   Outside a figure layer drawState.transform is null, so this returns
   the point unchanged and the Draw tab behaves as it always did.
   ------------------------------------------------------------ */
export function mapPoint(pt) {
  const mapped = applyTransform(drawState.transform, pt);
  // A repeated layer's copy (Figures, figureRepeat.js): one more canvas map, a shift, turn or mirror.
  return drawState.copy ? applyMap(drawState.copy, mapped) : mapped;
} // end mapPoint


// An empty extent: every real point will be smaller than Infinity and
// larger than -Infinity, so the first noteBounds() call sets all four.
// After drawing, minX still being Infinity means nothing was drawn.
export function newBounds() {
  return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
} // end newBounds


/* ------------------------------------------------------------
   noteBounds(pt): include pt in drawState.bounds (object space), if the
   caller has asked for bounds by setting drawState.bounds.
   drawLine calls this for both ends of every line it draws. Object
   space, not canvas space, so the box can be turned with the layer
   (figureCentroid.js) instead of growing as the layer turns.
   ------------------------------------------------------------ */
export function noteBounds(pt) {

  const b = drawState.bounds;
  if (!b) return;               // nobody asked: the Draw tab, or no figure

  if (pt.x < b.minX) b.minX = pt.x;
  if (pt.y < b.minY) b.minY = pt.y;
  if (pt.x > b.maxX) b.maxX = pt.x;
  if (pt.y > b.maxY) b.maxY = pt.y;

} // end noteBounds

// end drawTransform.js
