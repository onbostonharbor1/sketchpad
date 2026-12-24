/* ui/draw/drawPlace.js
   ============================================================
   Move X, Move Y and Scale for a Draw object (worklist 73)
   ============================================================
   Role:
     Most Draw objects have no Move or Scale settings of their own, but
     every one that has handles is placed by them. These three sliders
     change the handles (and, for Scale, the object's lengths: radius,
     size, ellipse axes), so the result is in the object's own params and
     is saved, undone and swept like any other change. An object with a
     setting of one of these names (Polygon's Move X) keeps its own, and
     one with no handles keeps the greyed slot. An object with a Zoom setting
     (Polygon) has Scale drive that.

     The sliders read from where the object was when its subtab was
     opened: 0, 0 and 100%. That starting place is tabState.place.

     A handle that is the midpoint of two others is left alone by Scale:
     the object puts it back between them (Line, Parabola, Radiate), and
     moving it would be read as "slide the whole line".

   Exports:
     withDrawPlace(tabState, redraw)   the info to build the controls from
   ============================================================ */

const LENGTHS = ["radius", "size", "ellipseLength", "ellipseHeight"];   // params that are lengths on the canvas


/* Objects whose lengths are read once, when they are built: Scale would do nothing (nor does their own
   Radius), so it stays greyed. */
const FIXED_SIZE = ["regularPursuit"];


/* centreOf: the middle of the handles. */
function centreOf(points) {
  let x = 0, y = 0;
  for (const p of points) { x += p.x; y += p.y; }
  return { x: x / points.length, y: y / points.length };
} // end centreOf


/* sizeOf: how big the object now is, as one number: its own length setting, or else how far its handles spread. */
function sizeOf(params) {
  for (const key of LENGTHS) if (params[key] > 0) return params[key];
  if (params.ellipse?.a > 0) return params.ellipse.a;
  const c = centreOf(params.points);
  return Math.max(...params.points.map((p) => Math.hypot(p.x - c.x, p.y - c.y)));
} // end sizeOf


/* isMidpoint: true when handle i lies halfway between two other handles. */
function isMidpoint(points, i) {
  const m = points[i];
  return points.some((a, j) => j !== i && points.some((b, k) => k > j && k !== i &&
    Math.hypot((a.x + b.x) / 2 - m.x, (a.y + b.y) / 2 - m.y) < 0.01 && Math.hypot(a.x - b.x, a.y - b.y) > 0.01));
} // end isMidpoint


/* move: every handle goes the same way. */
function move(params, dx, dy) {
  for (const p of params.points) { p.x += dx; p.y += dy; }
} // end move


/* resize: the handles and the lengths grow by `factor` about the handles' middle. */
function resize(params, factor) {
  const c = centreOf(params.points);
  const held = params.points.map((p, i) => isMidpoint(params.points, i));
  params.points.forEach((p, i) => {
    if (held[i]) return;
    p.x = c.x + (p.x - c.x) * factor;
    p.y = c.y + (p.y - c.y) * factor;
  });
  for (const key of LENGTHS) if (typeof params[key] === "number") params[key] *= factor;
  if (params.ellipse) params.ellipse = { a: params.ellipse.a * factor, b: params.ellipse.b * factor };
} // end resize


/* withDrawPlace: the open object's controls with Move X, Move Y and Scale added where it lacks them; redraw() is
   called after any change. The tab's own state is returned unchanged for an object with no handles. */
export function withDrawPlace(tabState, redraw) {
  const object = tabState.drawRegistry;
  const params = object.params;
  if (!params.points?.length) return tabState;
  if (!tabState.place) tabState.place = { ...centreOf(params.points), size: sizeOf(params) };
  const start = tabState.place;

  const now = {
    translateX: () => centreOf(params.points).x - start.x,
    translateY: () => centreOf(params.points).y - start.y,
    scale:      () => "zoom" in params ? params.zoom * 100 : start.size > 0 ? sizeOf(params) / start.size * 100 : 100
  };
  const added = Object.keys(now).filter((key) => !(key in params) && !(key === "scale" && FIXED_SIZE.includes(object.id)));
  let changed = null;   // {key, value}: the Move or Scale slider just used

  // The object's own parameters, read and written where they are, with the three beside them.
  const shown = {};
  for (const key of Object.keys(params)) {
    Object.defineProperty(shown, key, { enumerable: true, get: () => object.params[key], set: (v) => { object.params[key] = v; } });
  }
  const controls = { ...(object.controls || params) };
  for (const key of added) {
    Object.defineProperty(shown, key, { enumerable: true, get: now[key], set: (value) => { changed = { key, value }; } });
    controls[key] = { widget: "macro", type: key };
  }

  return {
    drawRegistry: { name: object.name, params: shown, controls },
    parameters: shown,
    redrawHandler: () => {
      if (changed?.key === "translateX") move(params, changed.value - now.translateX(), 0);
      if (changed?.key === "translateY") move(params, 0, changed.value - now.translateY());
      if (changed?.key === "scale" && "zoom" in params) params.zoom = changed.value / 100;
      else if (changed?.key === "scale" && now.scale() > 0) resize(params, changed.value / now.scale());
      changed = null;
      redraw();
    },
    onParamChange: tabState.onParamChange
  };
} // end withDrawPlace
