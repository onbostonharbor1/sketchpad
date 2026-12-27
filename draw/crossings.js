/* draw/crossings.js
   ============================================================
   Crossings: where layers cross, as a derived, filterable list of points
   ============================================================
   A crossing of curve A with curve B belongs to neither curve's own array
   of points, so it needs a home of its own: this list. It is derived and
   read-only. It is made again from the layers whenever they change (call
   crossingSet again) and nothing is stored. This file only computes; it
   draws nothing and changes nothing.

   A layer is { name, points, closed } for one line of points, or
   { name, paths, closed } for a layer made of many lines (the strings of a
   stitched layer: each string is a path of two points). closed true joins
   the last point of a line back to its first.

   Each entry of the list is
     { x, y,
       layers:   [nameA, nameB]       the two layers that cross (one name twice for a layer crossing itself)
       a, b:     { path, segment, t } as findIntersections gives them: which line of the layer, which segment of it
                                      (the string number, for a stitched layer), and how far along it, 0 to 1
       along:    [alongA, alongB]     the place on each line as a segment number plus t (3.25 is a quarter of the
                                      way along segment 3), which does not change when other points are added
       angle }                        the angle between the two lines there, 0 to 90 degrees

   The list is in a fixed order (by the first layer, its line and its place along it), so the same layers always give
   the same list. One generation only: crossings found here are not fed back in as new points.

   Choosing which crossings: crossingSet takes a keep function (options.keep), and the helpers below make the common
   ones; crossingsWhere filters a list already made.

   FUNCTIONS (alphabetical)
     crossingAngle(p1, p2, p3, p4)           the angle between segment p1-p2 and segment p3-p4, 0 to 90 degrees
     crossingPoints(list)                    the entries as plain { x, y } points, for another object to take as its nodes
     crossingSet(layers, options)            the crossings of the layers, as a list
     crossingsAbove(degrees)                 a keep function: only crossings at an angle of at least this many degrees
     crossingsBetween(nameA, nameB)          a keep function: only crossings of these two layers, in either order
     crossingsInside(left, top, right, bottom)  a keep function: only crossings inside a box
     crossingsWhere(list, keep)              the entries of a list that the keep function accepts
   ============================================================ */

import { findIntersections } from "./intersections.js";


/* crossingAngle: the angle between segment p1-p2 and segment p3-p4 in degrees, from 0 (side by side) to 90 (square on).
   Direction does not matter. A segment of no length gives 0. */
export function crossingAngle(p1, p2, p3, p4) {
  const ax = p2.x - p1.x, ay = p2.y - p1.y;
  const bx = p4.x - p3.x, by = p4.y - p3.y;
  const lengths = Math.hypot(ax, ay) * Math.hypot(bx, by);
  if (!(lengths > 0)) return 0;
  const cosine = Math.min(1, Math.abs(ax * bx + ay * by) / lengths);
  return Math.acos(cosine) * 180 / Math.PI;
} // end crossingAngle


/* segmentEnds: the two points of one segment of a line, the closing segment of a closed line included. */
function segmentEnds(points, segment, closed) {
  const next = closed ? (segment + 1) % points.length : segment + 1;
  return [points[segment], points[next]];
} // end segmentEnds


/* crossingSet: the crossings of the layers, as a list (see the header). options:
     mode   "between" (default for two or more layers): only where different layers cross
            "self" (default for one layer): only where a layer crosses itself, which for a stitched layer is where its
            strings cross
            "both": every crossing
     keep   a function from an entry to true or false, to choose which crossings stay (crossingsAbove and the other
            helpers make them)
     Any other option goes on to findIntersections (endMargin, mergeDistance, maxCount, timeLimit ...). */
export function crossingSet(layers, options = {}) {
  const { mode = layers.length > 1 ? "between" : "self", keep = null, ...searchOptions } = options;
  const lines = [], owners = [];
  layers.forEach((layer, layerNumber) => {
    const given = layer.paths || [layer.points || []];
    given.forEach((points, path) => { lines.push(points); owners.push({ layerNumber, path, closed: !!layer.closed }); });
  });
  const found = findIntersections(lines, { ...searchOptions, mode: "both", closed: owners.map((o) => o.closed) });
  const list = [];
  for (const crossing of found.points) {
    const ownerA = owners[crossing.a.path], ownerB = owners[crossing.b.path];
    const sameLayer = ownerA.layerNumber === ownerB.layerNumber;
    if (mode === "between" && sameLayer) continue;
    if (mode === "self" && !sameLayer) continue;
    // put the entry's two sides in layer order, so that the list does not depend on which line the search met first
    let [first, second] = [crossing.a, crossing.b];
    if (ownerA.layerNumber > ownerB.layerNumber) [first, second] = [second, first];
    const firstOwner = owners[first.path], secondOwner = owners[second.path];
    const [a1, a2] = segmentEnds(lines[first.path], first.segment, firstOwner.closed);
    const [b1, b2] = segmentEnds(lines[second.path], second.segment, secondOwner.closed);
    const entry = {
      x: crossing.x, y: crossing.y,
      layers: [layers[firstOwner.layerNumber].name, layers[secondOwner.layerNumber].name],
      a: { path: firstOwner.path, segment: first.segment, t: first.t },
      b: { path: secondOwner.path, segment: second.segment, t: second.t },
      along: [first.segment + first.t, second.segment + second.t],
      angle: crossingAngle(a1, a2, b1, b2)
    };
    entry.order = [firstOwner.layerNumber, firstOwner.path, entry.along[0]];
    list.push(entry);
  }
  list.sort((p, q) => (p.order[0] - q.order[0]) || (p.order[1] - q.order[1]) || (p.order[2] - q.order[2]));
  list.forEach((entry) => { delete entry.order; });
  return keep ? crossingsWhere(list, keep) : list;
} // end crossingSet


/* crossingsWhere: the entries of a list that the keep function accepts, in the same order. */
export function crossingsWhere(list, keep) {
  return list.filter((entry) => keep(entry));
} // end crossingsWhere


/* crossingsAbove: a keep function that accepts only crossings at an angle of at least this many degrees, which
   leaves out the shallow crossings where two lines only just meet. */
export function crossingsAbove(degrees) {
  return (entry) => entry.angle >= degrees;
} // end crossingsAbove


/* crossingsBetween: a keep function that accepts only crossings of the two named layers, in either order. */
export function crossingsBetween(nameA, nameB) {
  return (entry) => (entry.layers[0] === nameA && entry.layers[1] === nameB) || (entry.layers[0] === nameB && entry.layers[1] === nameA);
} // end crossingsBetween


/* crossingsInside: a keep function that accepts only crossings inside a box (its edges included). */
export function crossingsInside(left, top, right, bottom) {
  return (entry) => entry.x >= left && entry.x <= right && entry.y >= top && entry.y <= bottom;
} // end crossingsInside


/* crossingPoints: the entries as plain { x, y } points, so that another object can take the set as its list of nodes. */
export function crossingPoints(list) {
  return list.map((entry) => ({ x: entry.x, y: entry.y }));
} // end crossingPoints
