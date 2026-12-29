/* draw/intersections.js
   ============================================================
   Intersections: where lines made of points cross, found fast
   ============================================================
   findIntersections(paths, options) takes one or more paths (each an
   array of points, joined in order) and returns every place where one
   segment crosses another: a path crossing itself, or two paths crossing
   each other. It only computes; it draws nothing and changes nothing.

   How it is fast (a grid). Testing every segment against every other is
   n x n work: 20,000 segments make 200 million tests. Instead an
   invisible grid is laid over the paths, each segment is noted in every
   grid square its box touches, and a segment is tested only against the
   segments already noted in its own squares. Crossing segments always
   share a square, so nothing is missed, and the result is exactly what
   testing every pair gives, in a small fraction of the time.

   Tunable (options, every one with a default):
     cellSize       grid square size in pixels; default: twice the average
                    segment length
     neighbourSkip  segments this close in order along the same path are
                    not tested against each other (default 1: only
                    segments that touch end to end). Stops a mark at every
                    joint ("beading").
     endMargin      a fraction of each segment at each end where a crossing
                    is not counted (default 0: any crossing strictly inside
                    both segments). Parametrics uses 0.01, as before.
     countEnds      count segments that only meet at an end point (default false)
     mergeDistance  crossings closer than this (pixels) become one (default 0.5)
     mode           "both" (default), "self" (a path with itself only) or
                    "between" (different paths only)
     closed         true, or an array of true/false per path: the path's
                    last point joins back to its first (default false)
     near           pixels (default 0 = off; with 0 the results are exactly what they were without this option).
                    Above 0, places where two segments pass within this distance WITHOUT crossing are reported
                    too, as near misses. Found with the same grid (cell size at least near), the same
                    timeLimit and maxCount. Rules for near misses:
                    - two segments of ONE path are tested only when the distance ALONG the path between them
                      (the path's own length from the end of the earlier to the start of the later; on a closed
                      path the shorter way round) is at least nearAlong. So the rule is by distance along the
                      path, not by a count of steps, and a finely sampled curve does not bead;
                    - a near miss within near of a crossing is dropped (it is that crossing's neighbour);
                    - near misses within near of each other become one (the first found).
     nearAlong      pixels along a path (default 3 times near): see near.
     maxCount       stop after this many crossings and near misses, with a note (default 2000)
     timeLimit      stop after this many milliseconds, with a note (default 1000)

   Returns { points, notes }:
     points  [{ x, y, a: { path, segment, t }, b: { path, segment, t } }]
             a and b name the two segments (path number, segment number
             along it, and how far along it, 0 to 1) so a disc on a crossing
             can find it again after the paths change. A near miss (see near)
             also has near: true and gap, how far apart the segments are at
             their closest; its x, y is halfway between the two closest points
             and its a.t and b.t are where those points lie. A crossing has no
             near field. The crossings come first, then the near misses.
     notes   sentences, empty when nothing was cut short.
   Nothing is refused: empty or one-point paths give no crossings.

   FUNCTIONS (alphabetical)
     closestApproach(p1, p2, p3, p4)           how near two non-crossing segments come, and where
     crossingOf(p1, p2, p3, p4, margin, ends)  where two segments cross, or null
     findIntersections(paths, options)         the module's one entry point
     mergedWithin(points, distance)            (not exported) the points, near duplicates left out
   ============================================================ */


// The most grid squares one segment may cover.
const MAX_SQUARES = 1e6;

/* crossingOf: where segment p1-p2 crosses segment p3-p4, as { x, y, ua, ub }
   (ua and ub: how far along each, 0 to 1), or null. Parallel segments never
   cross here. margin: the fraction at each end that does not count. ends:
   whether touching at an end point counts. */
export function crossingOf(p1, p2, p3, p4, margin = 0, ends = false) {
  const denom = (p4.y - p3.y) * (p2.x - p1.x) - (p4.x - p3.x) * (p2.y - p1.y);
  if (denom === 0) return null;
  const ua = ((p4.x - p3.x) * (p1.y - p3.y) - (p4.y - p3.y) * (p1.x - p3.x)) / denom;
  const ub = ((p2.x - p1.x) * (p1.y - p3.y) - (p2.y - p1.y) * (p1.x - p3.x)) / denom;
  const lo = margin, hi = 1 - margin;
  const inside = ends || margin > 0
    ? (ua >= lo && ua <= hi && ub >= lo && ub <= hi)
    : (ua > 0 && ua < 1 && ub > 0 && ub < 1);
  if (!inside) return null;
  return { x: p1.x + ua * (p2.x - p1.x), y: p1.y + ua * (p2.y - p1.y), ua, ub };
} // end crossingOf


/* closestApproach: how near segment p1-p2 comes to segment p3-p4 when they do not cross: { d, x, y, ta, tb } where d is
   the distance, x and y halfway between the two closest points, and ta and tb how far along each segment they lie
   (0 to 1). The closest points of two segments that do not cross always include an end point of one of them.
   @param {XY} p1
   @param {XY} p2
   @param {XY} p3
   @param {XY} p4
   @returns {Approach} */
export function closestApproach(p1, p2, p3, p4) {
  /** @type {Approach | null} */
  let best = null;
  const tryPoint = (p, fromFirst, along) => {
    const q = fromFirst ? p3 : p1;
    const r = fromFirst ? p4 : p2;
    const dx = r.x - q.x, dy = r.y - q.y;
    const len2 = dx * dx + dy * dy;
    const u = len2 > 0 ? Math.max(0, Math.min(1, ((p.x - q.x) * dx + (p.y - q.y) * dy) / len2)) : 0;
    const cx = q.x + u * dx, cy = q.y + u * dy;
    const d = Math.hypot(p.x - cx, p.y - cy);
    if (best && d >= best.d) return;
    best = { d, x: (p.x + cx) / 2, y: (p.y + cy) / 2, ta: fromFirst ? along : u, tb: fromFirst ? u : along };
  };
  tryPoint(p1, true, 0);
  tryPoint(p2, true, 1);
  tryPoint(p3, false, 0);
  tryPoint(p4, false, 1);
  return /** @type {Approach} */ (/** @type {any} */ (best));  // set by tryPoint above; the checker cannot see assignments made inside it
} // end closestApproach


/* mergedWithin: the points, with any that lie closer than distance to one already kept left out (the first is kept).
   A distance of 0 or less keeps them all. */
function mergedWithin(points, distance) {
  if (!(distance > 0)) return points;
  const kept = [];
  const grid = new Map();                        // a coarse grid of kept points
  for (const p of points) {
    const c = Math.floor(p.x / distance), r = Math.floor(p.y / distance);
    let dup = false;
    for (let dc = -1; dc <= 1 && !dup; dc++) {
      for (let dr = -1; dr <= 1 && !dup; dr++) {
        for (const q of grid.get((c + dc) + "," + (r + dr)) || []) {
          if (Math.hypot(p.x - q.x, p.y - q.y) < distance) { dup = true; break; }
        }
      }
    }
    if (dup) continue;
    kept.push(p);
    const key = c + "," + r;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(p);
  }
  return kept;
} // end mergedWithin


/** findIntersections: see the header.
 * @param {XY[][]} paths
 * @param {IntersectionOptions} [options]
 */
export function findIntersections(paths, options = {}) {
  const o = {
    neighbourSkip: 1, endMargin: 0, countEnds: false, mergeDistance: 0.5,
    mode: "both", closed: false, maxCount: 2000, timeLimit: 1000, near: 0, ...options
  };
  const near = o.near > 0 ? o.near : 0;
  const nearAlong = o.nearAlong !== undefined && o.nearAlong >= 0 ? o.nearAlong : 3 * near;
  const notes = [];
  const clock = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
  const started = clock();

  // 1. Every segment: { path, segment, p1, p2 }, and each path's segment count.
  //    Each also carries its length and where it starts along its path (arc), for the near rule; each path's
  //    total length is kept in counts.
  const segs = [], counts = [];
  paths.forEach((pts, path) => {
    const closed = Array.isArray(o.closed) ? !!o.closed[path] : !!o.closed;
    const n = (pts || []).length;
    let count = 0;
    let arc = 0;
    const add = (p1, p2) => {
      const length = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      segs.push({ path, segment: count++, p1, p2, length, arc });
      arc += length;
    };
    for (let i = 0; i + 1 < n; i++) add(pts[i], pts[i + 1]);
    if (closed && n > 2) add(pts[n - 1], pts[0]);
    counts.push({ count, closed, total: arc });
  });
  if (segs.length < 2) return { points: [], notes };

  // 2. The grid square size: given, or twice the average segment length.
  let cell = o.cellSize ?? 0;
  if (!(cell > 0)) {
    const total = segs.reduce((sum, s) => sum + Math.hypot(s.p2.x - s.p1.x, s.p2.y - s.p1.y), 0);
    cell = Math.max(1, 2 * total / segs.length);
  }
  if (near > 0) cell = Math.max(cell, near);

  // 3. Are two segments of the same path too close in order to test?
  //    On a closed path the count wraps round (the last touches the first).
  const tooClose = (s, t) => {
    if (s.path !== t.path) return false;
    let gap = Math.abs(s.segment - t.segment);
    const c = counts[s.path];
    if (c.closed) gap = Math.min(gap, c.count - gap);
    return gap <= o.neighbourSkip;
  };
  // The distance along the path from the earlier segment t to the later one s (the shorter way on a closed path).
  const along = (s, t) => {
    const forward = s.arc - (t.arc + t.length);
    const c = counts[s.path];
    if (!c.closed) return forward;
    return Math.min(forward, c.total - (s.arc + s.length - t.arc));
  };
  const wanted = (s, t) => (o.mode === "self" ? s.path === t.path : o.mode === "between" ? s.path !== t.path : true);

  // 4. Walk the segments in order. Test each against the segments already
  //    noted in the squares its box touches, then note it there too.
  const grid = new Map();                        // "column,row" -> [segment numbers]
  const seenBy = new Int32Array(segs.length).fill(-1);   // so a pair sharing two squares is tested once
  const found = [];
  const nearMisses = [];
  let stopped = false;
  for (let k = 0; k < segs.length && !stopped; k++) {
    const s = segs[k];
    const c0 = Math.floor((Math.min(s.p1.x, s.p2.x) - near) / cell), c1 = Math.floor((Math.max(s.p1.x, s.p2.x) + near) / cell);
    const r0 = Math.floor((Math.min(s.p1.y, s.p2.y) - near) / cell), r1 = Math.floor((Math.max(s.p1.y, s.p2.y) + near) / cell);
    // A segment with an end at infinity, or so long for the cell size that it would cover millions of squares, is left out.
    if (!((c1 - c0 + 1) * (r1 - r0 + 1) <= MAX_SQUARES)) {
      notes.push("A segment too long to search was left out.");
      continue;
    }
    for (let c = c0; c <= c1 && !stopped; c++) {
      for (let r = r0; r <= r1 && !stopped; r++) {
        const key = c + "," + r;
        const here = grid.get(key);
        if (here) {
          for (const m of here) {
            if (stopped) break;                       // maxCount reached: take no more
            if (seenBy[m] === k) continue;
            seenBy[m] = k;
            const t = segs[m];
            if (!wanted(s, t)) continue;
            const crossable = !tooClose(s, t);
            const hit = crossable ? crossingOf(t.p1, t.p2, s.p1, s.p2, o.endMargin, o.countEnds) : null;
            if (hit) {
              found.push({ x: hit.x, y: hit.y,
                           a: { path: t.path, segment: t.segment, t: hit.ua },
                           b: { path: s.path, segment: s.segment, t: hit.ub } });
            } else if (near > 0 && (s.path !== t.path || along(s, t) >= nearAlong)) {
              const close = closestApproach(t.p1, t.p2, s.p1, s.p2);
              if (close.d > near) continue;
              nearMisses.push({ x: close.x, y: close.y, near: true, gap: close.d,
                                a: { path: t.path, segment: t.segment, t: close.ta },
                                b: { path: s.path, segment: s.segment, t: close.tb } });
            } else {
              continue;
            }
            if (found.length + nearMisses.length >= o.maxCount) {
              notes.push("Stopped at " + o.maxCount + " crossings (maxCount); there may be more.");
              stopped = true;
            }
          }
          here.push(k);
        } else {
          grid.set(key, [k]);
        }
      }
    }
    if (!stopped && (k & 1023) === 0 && clock() - started > o.timeLimit) {
      notes.push("Stopped after " + o.timeLimit + " ms (timeLimit), " + k + " of " + segs.length + " segments searched.");
      stopped = true;
    }
  }

  // 5. Crossings closer than mergeDistance become one (the first found).
  const merged = mergedWithin(found, o.mergeDistance);
  if (near === 0) return { points: merged, notes };

  // 6. Near misses: not within near of a crossing, and within near of each other they become one.
  const apart = nearMisses.filter((p) => !merged.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < near));
  return { points: merged.concat(mergedWithin(apart, near)), notes };
} // end findIntersections

// end intersections.js
