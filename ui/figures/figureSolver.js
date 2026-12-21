/* figureSolver.js
   ============================================================
   Figures Tab -- the one solver for welds and drags (15 December 2026)
   ============================================================
   Role:
     Every weld is a constraint: the points welded together hold one spot.
     A drag or a join is a pull: one point is set to a target and stays
     there. This file works out where every point goes, and reports the
     welds that cannot be met. It never refuses a move.

   Plain data in, plain data out. No DOM, no imports, no drawing. Tested
   on its own by tests/welds.mjs.

   The model:
     points   Map id -> { x, y, fixed? }
                x, y    the point's spot on the canvas now
                fixed   true when the point belongs to a sealed container:
                        its shape cannot change, so the other side moves
     welds    array of arrays of ids: each inner array holds one spot
     pulls    optional array of { id, x, y }: points set to a spot (a grabbed
              handle, or every point a change moved). A pulled point is never
              moved by a weld; its partners follow it. Older callers may pass
              a single `pull`, which is read the same way.

   The rules (Barry, 6 to 15 December):
     - Handle movement takes precedence: the pulled point stays where it was
       put, and the welds move the others.
     - A sealed point is fixed. A free point welded to it moves onto it.
     - Nothing is refused. A weld that cannot be met is reported in broken.

   Method: the spots travel outward from the anchors along the welds. The
   anchors are the pulled point (first) and the fixed points. A breadth-first
   walk visits each weld from a point whose spot is known, and sets the
   weld's other points to that spot. A point reached twice with different
   spots keeps the first; the final check reports any weld whose points
   still disagree beyond the tolerance. The walk is exact: no iteration, no
   averaging, so a pull reaches the end of a chain in one walk.

   Result: { points, broken }
     points  Map id -> { x, y }, the new spots (fixed points unchanged)
     broken  indexes into welds of the welds not met within tolerance
   ============================================================ */

// Default values. They come from the settings page (grouped there as
// "Figure solver"); the caller passes them in, these are only fallbacks.
export const SOLVER_DEFAULTS = {
  tolerance: 0.5       // px: a weld within this distance counts as met
};


/* dist: measure point separation in drawing coordinates for constraint checks. */
function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
} // end dist


/* solveWelds(model, options): see the header. Returns a new Map of spots;
   the model's points are not changed. */
export function solveWelds(model, options = {}) {
  const tolerance = options.tolerance ?? SOLVER_DEFAULTS.tolerance;

  if (!Number.isFinite(tolerance) || tolerance < 0) throw new Error("Invalid weld tolerance");
  const finite = p => Number.isFinite(p?.x) && Number.isFinite(p?.y);
  for (const p of model.points.values()) if (!finite(p)) throw new Error("Invalid weld coordinates");
  const seen = new Set();
  for (const p of model.pulls || (model.pull ? [model.pull] : [])) {
    if (!finite(p) || !model.points.has(p.id) || seen.has(p.id)) throw new Error("Invalid or duplicate pull");
    seen.add(p.id);
  }

  // Copies, so the caller's points change only by what it does with the result.
  const spots = new Map();
  for (const [id, p] of model.points) spots.set(id, { x: p.x, y: p.y });

  // A pull on a fixed (sealed) point is dropped: a sealed point never moves, so the weld shows broken instead (16 December).
  const pulls = (model.pulls || (model.pull ? [model.pull] : []))
    .filter((pl) => spots.has(pl.id) && !model.points.get(pl.id)?.fixed);
  for (const pl of pulls) spots.set(pl.id, { x: pl.x, y: pl.y });

  // Which welds each point is on.
  const weldsOf = new Map();
  model.welds.forEach((weld, w) => {
    for (const id of weld) {
      if (!weldsOf.has(id)) weldsOf.set(id, []);
      weldsOf.get(id).push(w);
    }
  });

  // The anchors, pulled first, then the fixed points in the figure's order.
  const known = new Set();
  const queue = [];
  const anchor = (id) => { known.add(id); queue.push(id); };
  for (const pl of pulls) if (!known.has(pl.id)) anchor(pl.id);
  for (const [id, p] of model.points) if (p.fixed && spots.has(id) && !known.has(id)) anchor(id);

  // Breadth-first walk: each weld of a known point hands its spot to its other points.
  for (let k = 0; k < queue.length; k++) {
    const from = spots.get(queue[k]);
    for (const w of weldsOf.get(queue[k]) || []) {
      for (const id of model.welds[w]) {
        if (known.has(id) || !spots.has(id)) continue;
        if (model.points.get(id)?.fixed) continue;
        spots.set(id, { x: from.x, y: from.y });
        known.add(id);
        queue.push(id);
      }
    }
  }

  // A weld is broken when any two of its points are further apart than the tolerance.
  const broken = [];
  model.welds.forEach((weld, w) => {
    let met = weld.length >= 2 && new Set(weld).size === weld.length && weld.every(id => spots.has(id));
    for (let a = 0; a < weld.length && met; a++) {
      for (let b = a + 1; b < weld.length && met; b++) {
        const pa = spots.get(weld[a]), pb = spots.get(weld[b]);
        if (pa && pb && dist(pa, pb) > tolerance) met = false;
      }
    }
    if (!met) broken.push(w);
  });

  return { points: spots, broken };
} // end solveWelds


/* ============================================================
   solveNested(outer, containers, options)   (17 December)
   ------------------------------------------------------------
   A container is a rigid frame from outside (Barry, 17 December). Its
   inside is solved first, then the outside with each container's
   outside points held where the inside left them.

     outer       a model as for solveWelds: points, welds, pulls
     containers  [ { inner, ports } ]:
                   inner  a model for the container's own points and welds
                   ports  Map outerId -> innerId: the outer points that
                          are welded to a point inside this container

   Weld target "none" (the default): an outer point on a container is
   fixed, so no outside weld can move it. A weld that would need it moved
   is reported broken. Returns { points, broken, innerBroken }:
     points       Map id -> { x, y }, the outer spots
     broken       indexes into outer.welds not met
     innerBroken  one array of indexes per container, into its inner.welds
   ============================================================ */
export function solveNested(outer, containers = [], options = {}) {
  const innerBroken = [];
  const points = new Map(outer.points);
  for (const c of containers) {
    const inside = solveWelds(c.inner, options);
    innerBroken.push(inside.broken);
    for (const [outerId, innerId] of c.ports) {
      const spot = inside.points.get(innerId);
      if (!spot) continue;
      points.set(outerId, { x: spot.x, y: spot.y, fixed: true });
    }
  }
  const outside = solveWelds({ ...outer, points }, options);
  return { points: outside.points, broken: outside.broken, innerBroken };
} // end solveNested
