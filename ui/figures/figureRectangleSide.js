/* figureRectangleSide.js
   ============================================================
   Figures Tab -- a rectangle's side lengthened by a welded point
   (15 December, Barry's rule)
   ============================================================
   A rectangle has four corners, points[0] to points[3], in order around it.
   Side k runs from corner k to corner (k + 1) % 4. A point welded to a side
   (the end of a parabola, say) is moved to a target spot on the side's line.
   The side's end nearer the target moves along the side's own line so the
   side reaches the spot.

     Rectangular ticked: pure geometry. The side and its opposite side both
       grow or shrink by the same amount, and the rectangle stays a rectangle.
       The two corners at the moving end move together.
     Rectangular unticked: only the moving corner moves, along the line. The
       other corners stay put, so the rectangle is no longer one.

   Pure: arrays in, a new array of four { x, y } out. No drawing, no state.
   Called from figureWeldMove.js (placeOn) for a rectangle side.
   ============================================================ */

const EPS = 1e-9;

// lengthenRectangleSide(points, k, target, rectangular): the four corners
// after side k is lengthened to reach target. points: four { x, y }; target:
// { x, y }. Returns new points; the input is not changed.
export function lengthenRectangleSide(points, k, target, rectangular) {
  const out = points.map((p) => ({ x: p.x, y: p.y }));
  const a = out[k];
  const b = out[(k + 1) % 4];
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < EPS) return out;                         // a degenerate side has no line to lengthen
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;

  // How far along the side's line the target lies, from the end b (positive)
  // or from the end a (negative).
  const fromA = (target.x - a.x) * ux + (target.y - a.y) * uy;
  const beyondB = fromA - len;
  if (Math.abs(fromA - len / 2) <= len / 2) return out;   // inside the side: nothing to lengthen
  if (fromA > len) {
    // The target is past b: move b (and, when ticked, the corner after it) out to it.
    const d = beyondB;
    moveBy(out, (k + 1) % 4, ux * d, uy * d);
    if (rectangular) moveBy(out, (k + 2) % 4, ux * d, uy * d);
  } else {
    // The target is before a: move a (and, when ticked, the corner before it) out to it.
    const d = fromA;                                 // negative
    moveBy(out, k, ux * d, uy * d);
    if (rectangular) moveBy(out, (k + 3) % 4, ux * d, uy * d);
  }
  return out;
}

// bendRectangleSide(points, k, target, t, rectangular): a point that sits at
// fraction t along side k (from corner k toward corner k+1) is moved to target,
// which lies on the side's line. Its side grows or shrinks at the end that needs
// the least movement: corner k+1 (and k+2 when ticked) or corner k (and k+3).
// Returns new points; the input is not changed.
export function bendRectangleSide(points, k, target, t, rectangular) {
  const out = points.map((p) => ({ x: p.x, y: p.y }));
  const a = out[k];
  const b = out[(k + 1) % 4];
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < EPS) return out;
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  const sT = (target.x - a.x) * ux + (target.y - a.y) * uy;   // target's place along the line from a

  // Moving end b: the point lands at t * (len + d) = sT, so d = sT / t - len.
  // Moving end a by delta: the point lands at delta * (1 - t) + t * len = sT.
  let plan = null;
  if (t > EPS) {
    const d = sT / t - len;
    plan = { end: "b", amount: d, cost: Math.abs(d) };
  }
  if (t < 1 - EPS) {
    const delta = (sT - t * len) / (1 - t);
    if (!plan || Math.abs(delta) < plan.cost) plan = { end: "a", amount: delta, cost: Math.abs(delta) };
  }
  if (!plan || plan.cost < EPS) return out;

  const dx = ux * plan.amount, dy = uy * plan.amount;
  if (plan.end === "b") {
    moveBy(out, (k + 1) % 4, dx, dy);
    if (rectangular) moveBy(out, (k + 2) % 4, dx, dy);
  } else {
    moveBy(out, k, dx, dy);
    if (rectangular) moveBy(out, (k + 3) % 4, dx, dy);
  }
  return out;
}

// moveBy(points, i, dx, dy): moves one corner by a canvas amount, in place.
function moveBy(points, i, dx, dy) {
  points[i] = { x: points[i].x + dx, y: points[i].y + dy };
}

// end figureRectangleSide.js
