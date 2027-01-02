/* draw/ranges.js
   ============================================================
   A range of nails on a line (worklist item 281)
   ============================================================
   A range is a run of the nails of one line, given as two shares of the way along it, from and to, in percent
   (0 is the first nail, 100 the last). Shares, not nail numbers, so the range keeps its relative position when the
   number of nails changes (Barry, 1 January 2027: "keep the relative position"). The stitches then take the run as
   the array they work on: the same stitching as always, on fewer points.

   On a closed loop (its last point is its first) a range whose from is past its to runs on round the start of the
   loop. On an open line it is taken as from the smaller to the larger.

   Only computes points: no drawing, no state. Points are plain { x, y }.

   Exports: isWholeRange, rangeOfPoints, pointAlongRun
   ============================================================ */

const NEAR = 1e-6;


/* isWholeRange: true when from and to leave the whole line (the settings missing count as 0 and 100). */
export function isWholeRange(fromPct, toPct) {
  return Number(fromPct ?? 0) <= 0 && Number(toPct ?? 100) >= 100;
} // end isWholeRange


/* rangeOfPoints: the run of the points between two shares of the way along them (percent). Each share is
   put on the nearest point. A run has at least two points. A closed loop's points end where they began; a range that
   runs past the start of the loop takes the points to the end, then on from the second point. */
export function rangeOfPoints(pts, fromPct, toPct, closed) {
  const n = pts.length;
  if (n < 3 || isWholeRange(fromPct, toPct)) return pts;
  const last = n - 1;
  const share = (pct) => Math.min(1, Math.max(0, Number(pct) / 100));
  let i0 = Math.round(share(fromPct ?? 0) * last);
  let i1 = Math.round(share(toPct ?? 100) * last);
  const ring = closed && Math.hypot(pts[0].x - pts[last].x, pts[0].y - pts[last].y) < NEAR;
  if (i0 > i1 && ring) return [...pts.slice(i0), ...pts.slice(1, i1 + 1)];
  if (i0 > i1) [i0, i1] = [i1, i0];
  if (i1 - i0 < 1) i1 = Math.min(last, i0 + 1), i0 = Math.max(0, i1 - 1);
  return pts.slice(i0, i1 + 1);
} // end rangeOfPoints


/* pointAlongRun: the point a share u (0 to 1) of the way along a run of points, counting by points (each piece
   between two points the same share), on the straight piece between the two it falls between. */
export function pointAlongRun(run, u) {
  const last = run.length - 1;
  const f = Math.min(1, Math.max(0, u)) * last;
  const i = Math.min(Math.floor(f + NEAR), last - 1);
  const fr = f - i;
  const a = run[i];
  const b = run[Math.min(i + 1, last)];
  return { x: a.x + (b.x - a.x) * fr, y: a.y + (b.y - a.y) * fr };
} // end pointAlongRun
