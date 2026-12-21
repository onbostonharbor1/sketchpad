/* solveNested.js
   ============================================================
   Common -- code kept but not used by the app (20 December 2026)
   ============================================================
   Role:
     The app does not call anything in this file. solveNested was written
     on 17 December for containers solved inside-out; the containers that
     were built (figureContainers.js, figureWeldMove.js) took another
     route. Barry asked on 20 December to keep it rather than delete it
     ("if not used, place it in common"). It is still tested, by
     tests/containers.mjs, so it stays correct if it is ever wanted.

   The folder common/ holds code like this: kept, tested, not wired in.

   Exports:
     solveNested(outer, containers, options)
   ============================================================ */

import { solveWelds } from "../ui/figures/figureSolver.js";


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
