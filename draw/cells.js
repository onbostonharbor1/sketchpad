/* draw/cells.js
   ============================================================
   Cells: the closed regions a curve's own crossings cut the page into
   ============================================================
   A closed curve that crosses itself (a Lissajous figure, a rose) divides the page into regions. This file gives
   them, as a derived, read-only list: it is made again whenever cells is called, nothing is stored, and it only
   computes; it draws nothing and changes nothing. crossings.js says where a curve crosses itself; this says what
   lies between.

   Why a file of its own: crossings.js makes a list of points. A cell is a different thing, a region with a boundary,
   neighbours and a colour, and it needs a walk round a graph, which would be most of what crossings.js is. It takes its
   crossings from crossingSet, so the two agree.

   Words
     crossing  a place where the curve meets itself. Three or more passes meeting at one point (a rose's middle) are
               one crossing, as in draw/magicPoints.js.
     pass      one time the curve goes through a crossing. A plain crossing has two passes, the rose's middle three.
     arc       the stretch of curve between two consecutive passes, going along the curve. A closed curve with m
               passes has m arcs, the last running on round past the end of the list of points to the first pass.
     cell      a closed region whose edge is made of arcs. The outside is not a cell and is left out.

   The input is the layer crossingSet takes: { name, points, closed }. The curve must be closed, and must go round once:
   a curve that retraces itself (an odd rose goes round twice) is given as one period of it (draw/curves.js says how
   long, in its period function), as magicPoints does. A meeting at less than 2 degrees is a touch, not a crossing, and
   is left out, as in magicPoints. The crossings are searched with countEnds on, so that a crossing exactly at a point
   of the list (a symmetric curve sampled at its crossing) is not missed, and with crossings that are close together
   gathered into one place (within a thousandth of the size of the curve).

   The result is { cells, notes }. Each cell is
     { number,                                the cell's place in the list, from 0
       arcs:       [{ arc, from, to, forward }]   its arcs in order round it. arc is the arc's number along the curve,
                                                from 0; from and to are the arc's ends as places along the curve (a
                                                segment number plus how far along it, as crossings.js names places,
                                                so the names do not change when Steps does), from being the earlier
                                                pass; forward says whether going round the cell goes the way the
                                                curve goes
       corners:    [{ x, y }]                   the crossing at the start of each arc (as walked), one for each arc
       neighbours: [numbers]                    the cells that share an arc with it, in order
       phase }                                  0 or 1: the colour of the cell in a colouring where cells that share
                                                an arc differ. Worked out, not assumed: the number of times a line from
                                                a point inside the cell to infinity crosses the curve, odd or even.
                                                The outside is phase 0.
   The order is fixed: by the place along the curve of each cell's first arc (its lowest arc number; where two cells
   share it, the one that goes along it forwards first), and each cell's arcs start at that arc. So the same layer
   always gives the same list.
   Cells that share only a crossing are not neighbours: a figure eight's two loops have the same phase.
   A curve with no crossing has one cell, the inside, bounded by one arc that is the whole curve. An open curve gives no
   cells and a note. Nothing is refused.

   Method: every pass is put in order along the curve and joined to the next by an arc; each arc is two directed edges,
   one each way. At each crossing the edges leaving it are put in order of angle. A cell is walked by following an edge to
   its far end and taking the next edge round that crossing in the same turning direction; the walk ends where it
   began. Arcs that touch at a crossing (the petals of an even rose at its middle all do) leave it in nearly the same
   direction, so those are put in order by which way they bend, from the point a quarter of the way along each. The walk that goes round the other way is the outside (it has the largest area, with the opposite sign). Check
   (a note if it fails): a connected drawing with m arcs and v crossings has m - v + 2 regions counting the outside, so
   m - v + 1 cells, which is n + 1 for n plain crossings.

   Known limit: the crossings are those of the straight lines between the layer's points, so a curve that is too
   coarse can have crossings that are not the curve's.

   FUNCTIONS (alphabetical)
     cells(layer)       the cells of one closed curve, as { cells, notes }
   (private: arcsOf, byAngle, chordAngle, clusterCrossings, insidePoint, parityOf, placeAt, tangentAt, turnBetween, walkFaces)
   ============================================================ */

import { crossingSet, crossingsAbove } from "./crossings.js";

const LEAST_ANGLE = 2;               // degrees: a meeting at less than this is a touch, not a crossing
const NEARLY_THE_SAME = 6 * Math.PI / 180;   // radians: arcs leaving a crossing this close in direction touch there
const SAME_PASS = 1.5;               // two places closer than this many segments, at one crossing, are one pass


/* placeAt: the point of the curve at a place (a segment number plus how far along it). */
function placeAt(points, place) {
  const n = points.length;
  const wrapped = ((place % n) + n) % n;
  const segment = Math.floor(wrapped);
  const t = wrapped - segment;
  const a = points[segment], b = points[(segment + 1) % n];
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
} // end placeAt


/* tangentAt: which way the curve is heading at a place: the direction of the segment the place is on. */
function tangentAt(points, place) {
  const n = points.length;
  const segment = Math.floor(((place % n) + n) % n);
  const a = points[segment], b = points[(segment + 1) % n];
  return { x: b.x - a.x, y: b.y - a.y };
} // end tangentAt


/* clusterCrossings: the crossings that lie within distance of each other, gathered into one place each: a list of
   { x, y, places: [places along the curve, one for each pass] }, the places in order, those within SAME_PASS segments
   of each other (the same pass found from two partners) made one. */
function clusterCrossings(crossings, distance, n) {
  const owner = crossings.map((_, i) => i);
  const find = (i) => (owner[i] === i ? i : (owner[i] = find(owner[i])));
  for (let i = 0; i < crossings.length; i++) {
    for (let j = i + 1; j < crossings.length; j++) {
      if (Math.hypot(crossings[i].x - crossings[j].x, crossings[i].y - crossings[j].y) < distance) owner[find(j)] = find(i);
    }
  }
  const groups = new Map();
  crossings.forEach((crossing, i) => {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(crossing);
  });
  const list = [];
  for (const group of groups.values()) {
    const x = group.reduce((sum, c) => sum + c.x, 0) / group.length;
    const y = group.reduce((sum, c) => sum + c.y, 0) / group.length;
    const all = group.flatMap((c) => c.along).map((place) => ((place % n) + n) % n).sort((p, q) => p - q);
    const places = [];
    for (const place of all) {
      const last = places.length ? places[places.length - 1] : null;
      if (last !== null && place - last < SAME_PASS) continue;
      places.push(place);
    }
    // the first and last may be one pass found either side of the end of the list
    if (places.length > 1 && places[0] + n - places[places.length - 1] < SAME_PASS) places.pop();
    list.push({ x, y, places });
  }
  return list;
} // end clusterCrossings


/* chordAngle: the direction from the crossing to a point a quarter of the way along an arc, going from one end of it.
   places: the arc's two ends as places along the curve, from before to after; forward: from the first end (else from the
   second). A tangent says which way an arc leaves a crossing; this says which way it bends, which is what separates two
   arcs that touch there (the petals of an even rose all touch at its middle). */
function chordAngle(points, from, to, forward, at) {
  const n = points.length;
  const span = to - from;
  const place = forward ? from + span / 4 : to - span / 4;
  const far = placeAt(points, place);
  return Math.atan2(far.y - at.y, far.x - at.x);
} // end chordAngle


/* turnBetween: the angle from direction one to direction two, in -pi up to pi. */
function turnBetween(one, two) {
  let turn = two - one;
  while (turn > Math.PI) turn -= 2 * Math.PI;
  while (turn <= -Math.PI) turn += 2 * Math.PI;
  return turn;
} // end turnBetween


/* byAngle: the edges leaving one crossing, put in order of angle (counter-clockwise on a page with y up). Edges whose
   tangents are within NEARLY_THE_SAME of each other (arcs that touch there) are put in order by how they bend. */
function byAngle(list, edges) {
  const sorted = list.slice().sort((p, q) => edges[p].angle - edges[q].angle || p - q);
  if (sorted.length < 2) return sorted;
  // groups of edges whose tangents lie close together, going round once
  const groups = [[sorted[0]]];
  for (let k = 1; k < sorted.length; k++) {
    const last = groups[groups.length - 1];
    if (Math.abs(turnBetween(edges[last[last.length - 1]].angle, edges[sorted[k]].angle)) < NEARLY_THE_SAME) last.push(sorted[k]);
    else groups.push([sorted[k]]);
  }
  if (groups.length > 1) {
    const first = groups[0], last = groups[groups.length - 1];
    if (Math.abs(turnBetween(edges[last[last.length - 1]].angle, edges[first[0]].angle)) < NEARLY_THE_SAME) {
      groups.pop();
      groups[0] = last.concat(first);
    }
  }
  const out = [];
  for (const group of groups) {
    if (group.length === 1) { out.push(group[0]); continue; }
    const mean = edges[group[0]].angle;
    group.sort((p, q) => turnBetween(mean, edges[p].chord) - turnBetween(mean, edges[q].chord) || p - q);
    out.push(...group);
  }
  return out;
} // end byAngle


/* arcsOf: the arcs and their two directed edges, and the edges leaving each crossing in order of angle.
   Edge 2i goes along arc i with the curve, edge 2i+1 goes back along it. */
function arcsOf(points, crossings) {
  const n = points.length;
  const passes = [];
  crossings.forEach((crossing, vertex) => crossing.places.forEach((place) => passes.push({ place, vertex })));
  passes.sort((p, q) => p.place - q.place);
  const m = passes.length;
  const edges = [];                                // { from: vertex, to: vertex, arc, forward, angle, chord }
  const leaving = crossings.map(() => []);
  for (let i = 0; i < m; i++) {
    const here = passes[i], next = passes[(i + 1) % m];
    const from = here.place;
    const to = next.place > from ? next.place : next.place + n;
    const ahead = tangentAt(points, here.place);
    const behind = tangentAt(points, next.place);
    edges.push({ from: here.vertex, to: next.vertex, arc: i, forward: true, angle: Math.atan2(ahead.y, ahead.x),
                 chord: chordAngle(points, from, to, true, crossings[here.vertex]) });
    edges.push({ from: next.vertex, to: here.vertex, arc: i, forward: false, angle: Math.atan2(-behind.y, -behind.x),
                 chord: chordAngle(points, from, to, false, crossings[next.vertex]) });
    leaving[here.vertex].push(2 * i);
    leaving[next.vertex].push(2 * i + 1);
  }
  return { passes, edges, leaving: leaving.map((list) => byAngle(list, edges)) };
} // end arcsOf


/* walkFaces: every face of the drawing, as a list of edge numbers in order round it. From an edge, the next edge of
   its face is the one before its twin in the angle order at the edge's far end. */
function walkFaces(edges, leaving) {
  const slot = new Map();                          // edge -> its place in the angle order at its start
  leaving.forEach((list) => list.forEach((edge, k) => slot.set(edge, k)));
  const seen = new Array(edges.length).fill(false);
  const faces = [];
  for (let start = 0; start < edges.length; start++) {
    if (seen[start]) continue;
    const face = [];
    let edge = start;
    while (!seen[edge]) {
      seen[edge] = true;
      face.push(edge);
      const twin = edge ^ 1;
      const around = leaving[edges[edge].to];
      edge = around[(slot.get(twin) - 1 + around.length) % around.length];
    }
    faces.push(face);
  }
  return faces;
} // end walkFaces


/* insidePoint: a point inside a polygon (a list of points): the middle of the first stretch of a horizontal line
   through it that lies inside. The line is put between two heights of the polygon's corners and the curve's own points, so
   that it meets no corner. */
function insidePoint(polygon, avoid) {
  const heights = polygon.map((p) => p.y).sort((p, q) => p - q);
  const low = heights[0], high = heights[heights.length - 1];
  for (const share of [0.5, 0.37, 0.63, 0.29, 0.71, 0.43, 0.57]) {
    const y = low + share * (high - low);
    if (avoid.some((p) => Math.abs(p.y - y) < 1e-9 * (1 + Math.abs(y)))) continue;
    const xs = [];
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i], b = polygon[(i + 1) % polygon.length];
      if ((a.y > y) !== (b.y > y)) xs.push(a.x + (y - a.y) / (b.y - a.y) * (b.x - a.x));
    }
    xs.sort((p, q) => p - q);
    if (xs.length >= 2) return { x: (xs[0] + xs[1]) / 2, y };
  }
  return { x: polygon[0].x, y: polygon[0].y };
} // end insidePoint


/* parityOf: how many times a line from a point, going right to infinity, crosses the closed curve: 0 or 1 for even or
   odd. */
function parityOf(points, at) {
  let count = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    if ((a.y > at.y) === (b.y > at.y)) continue;
    const x = a.x + (at.y - a.y) / (b.y - a.y) * (b.x - a.x);
    if (x > at.x) count++;
  }
  return count % 2;
} // end parityOf


/* cells: the cells of one closed curve (see the header). */
export function cells(layer) {
  const points = layer.points || [];
  const notes = [];
  if (!layer.closed) return { cells: [], notes: ["An open curve has no cells."] };
  if (points.length < 3) return { cells: [], notes: ["A curve of fewer than three points has no cells."] };
  const n = points.length;

  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const size = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const found = crossingSet([layer], { mode: "self", keep: crossingsAbove(LEAST_ANGLE), mergeDistance: 0, countEnds: true });
  const crossings = clusterCrossings(found, 1e-3 * size, n);

  // No crossing: the inside is the one cell, bounded by the whole curve.
  if (crossings.length === 0) {
    const inside = insidePoint(points, points);
    return {
      cells: [{ number: 0, arcs: [{ arc: 0, from: 0, to: n, forward: true }], corners: [], neighbours: [], phase: parityOf(points, inside) }],
      notes
    };
  }

  const { passes, edges, leaving } = arcsOf(points, crossings);
  const m = passes.length;
  const v = crossings.length;
  const faces = walkFaces(edges, leaving);

  // The points of the edge's arc, taken in the direction of the edge, from the crossing at its start to the crossing at its end.
  const polylineOf = (edge) => {
    const arc = edges[edge].arc;
    const from = passes[arc].place;
    let to = passes[(arc + 1) % m].place;
    if (to <= from) to += n;
    const along = [crossings[passes[arc].vertex]];
    for (let k = Math.floor(from) + 1; k < to; k++) {
      if (k > from) along.push(points[k % n]);
    }
    along.push(crossings[passes[(arc + 1) % m].vertex]);
    return edges[edge].forward ? along : along.slice().reverse();
  };
  const faceInfo = faces.map((face) => {
    const polygon = [];
    for (const edge of face) {
      const line = polylineOf(edge);
      for (let k = 0; k < line.length - 1; k++) polygon.push(line[k]);
    }
    let area = 0;
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i], b = polygon[(i + 1) % polygon.length];
      area += a.x * b.y - b.x * a.y;
    }
    return { face, polygon, area: area / 2 };
  });

  // The outside is the face of greatest area; the others turn the other way round.
  let outer = 0;
  faceInfo.forEach((info, i) => { if (Math.abs(info.area) > Math.abs(faceInfo[outer].area)) outer = i; });
  const inner = faceInfo.filter((_, i) => i !== outer);
  const expected = m - v + 1;
  if (inner.length !== expected) notes.push("Found " + inner.length + " cells where " + expected + " were expected: the count check failed.");
  if (inner.some((info) => Math.sign(info.area) === Math.sign(faceInfo[outer].area))) notes.push("A cell turned the same way as the outside: the walk check failed.");

  // Order: by each cell's lowest arc, forwards first; each cell's arcs start there.
  const ordered = inner.map((info) => {
    let first = 0;
    info.face.forEach((edge, k) => {
      const best = info.face[first];
      if (edges[edge].arc < edges[best].arc || (edges[edge].arc === edges[best].arc && edges[edge].forward && !edges[best].forward)) first = k;
    });
    return { ...info, face: info.face.slice(first).concat(info.face.slice(0, first)) };
  });
  ordered.sort((p, q) => {
    const a = edges[p.face[0]], b = edges[q.face[0]];
    return (a.arc - b.arc) || (Number(b.forward) - Number(a.forward));
  });

  // Which cell lies on each side of each arc.
  const sides = new Map();                         // arc -> cell numbers
  ordered.forEach((info, number) => {
    for (const edge of info.face) {
      const arc = edges[edge].arc;
      if (!sides.has(arc)) sides.set(arc, []);
      sides.get(arc).push(number);
    }
  });

  const result = ordered.map((info, number) => {
    const neighbours = new Set();
    for (const edge of info.face) {
      for (const other of sides.get(edges[edge].arc)) if (other !== number) neighbours.add(other);
    }
    return {
      number,
      arcs: info.face.map((edge) => {
        const arc = edges[edge].arc;
        return { arc, from: passes[arc].place, to: passes[(arc + 1) % m].place, forward: edges[edge].forward };
      }),
      corners: info.face.map((edge) => ({ x: crossings[edges[edge].from].x, y: crossings[edges[edge].from].y })),
      neighbours: [...neighbours].sort((p, q) => p - q),
      phase: parityOf(points, insidePoint(info.polygon, points))
    };
  });
  return { cells: result, notes };
} // end cells

// end cells.js
