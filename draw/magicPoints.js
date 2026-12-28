/* draw/magicPoints.js
   ============================================================
   Magic points: the named places on a curve that other layers may hold on to
   ============================================================
   A magic point is a named place on a library curve: the top of a petal, the
   point of a cusp, a place where the curve crosses itself. This file gives
   them lasting names and says which nail each falls on. It is the naming
   step of the parametrics design (docs/PARAMETRICS.html); it only computes,
   draws nothing, changes nothing and holds nothing. Holding Steps to a
   multiple while something is welded to one is a separate step, not built here.

   A name is a kind and a member number: "tip 3", "cusp 1", "crossing 2". The
   members of a kind are numbered from 1, in order round the curve from the
   place where the curve starts (share 0). A kind a curve does not have is not
   in the list, so a curve with no magic points gives an empty list: that is how
   it says so. Kinds:
     tip       an extreme: the top of a petal or lobe, where the curve turns back
     cusp      a sharp point
     crossing  a place where the curve crosses itself, as a rose or a Lissajous does

   Where tips and cusps are comes from each curve's own definition (the magic
   function in draw/curves.js), and so does whether it can cross itself. A crossing is not
   at a place that can be written down for every curve, so it is found by
   search: the curve is sampled finely and the places where it crosses itself
   are found by findIntersections (draw/intersections.js), then each is made exact by a few steps of Newton's method on
   the curve's own equations. Where the curve runs over itself (a rose with odd k goes round twice) it does not cross itself: the search
   looks along one period of the curve only (the period function in draw/curves.js), and a meeting at less than 2 degrees is
   left out. A crossing is identified by
   the pair of places (t1, t2) that meet there, as shares of the way round with
   t1 before t2, and not by a number along the curve, so it is the same crossing
   when Steps changes. Its member number only counts crossings in order of t1 and can change if a
   setting makes the crossings change. Where
   three or more passes meet at one point (a rose at its middle) they count as one crossing, named by
   the first two passes found. Shares are exact to about 1 part in a million.

   Each entry is
     { kind, member, name, share, shares, index, onNail }
       share    where it is, as a fraction of the way round (0 up to 1), in the curve's own parameter t
       shares   for a crossing, [t1, t2]; for the other kinds, [share]
       index    the number of the nail nearest to it, at this Steps (a nail's number is its place in the
                layer's own array)
       onNail   true when that nail is on it (to within a hundredth of the gap between nails); only then is a
                weld on the magic point the same as a weld on a nail. Steps a multiple of the count of
                its kind (and of the others) is what puts every magic point on a nail.
   Nails are placed as nailShares (draw/curves.js) places them, so Even spacing is allowed for.

   FUNCTIONS (alphabetical)
     magicPoints(curve, steps, s)    every magic point of a curve at these settings, named, with the nail nearest each
   ============================================================ */

import { curveAt, nailShares } from "./curves.js";
import { crossingAngle } from "./crossings.js";
import { findIntersections } from "./intersections.js";

const TAU = 2 * Math.PI;

// How many points the search for crossings samples the curve at, and the size it works at (so that the search's
// own merge distance of half a pixel is small beside the curve).
const SEARCH_SAMPLES = 1440;
const SEARCH_SIZE = 1000;

// Where the search's first sample is, as a fraction of the gap between samples, so that no sample sits on a place
// where a curve is likely to cross itself (the middle of a rose, for one); findIntersections does not count
// two segments that only meet at their ends.
const SEARCH_OFFSET = 0.37;

// A meeting of two parts of the curve at a smaller angle than this, in degrees, is the curve running over itself.
const LEAST_ANGLE = 2;


/* refinedPair: a crossing's two places made exact. first and second are shares of the way round, close to where the
   curve meets itself; a few steps of Newton's method on the curve's equations (the two places move until the curve's
   two points are the same point). Gives the pair as it was if the steps do not settle. */
function refinedPair(curve, s, first, second) {
  const turns = curve.turns ? curve.turns(s) : 1;
  const pointAt = (share) => curveAt(curve, TAU * share * turns, s);
  const slope = (share) => {
    const h = 1e-6;
    const before = pointAt(share - h), after = pointAt(share + h);
    return { x: (after.x - before.x) / (2 * h), y: (after.y - before.y) / (2 * h) };
  };
  let a = first, b = second;
  for (let step = 0; step < 8; step++) {
    const pa = pointAt(a), pb = pointAt(b);
    const ex = pa.x - pb.x, ey = pa.y - pb.y;
    const da = slope(a), db = slope(b);
    const det = da.x * -db.y - -db.x * da.y;
    if (Math.abs(det) < 1e-12) return [first, second];
    const moveA = (ex * -db.y - -db.x * ey) / det;
    const moveB = (da.x * ey - ex * da.y) / det;
    a -= moveA;
    b -= moveB;
    if (Math.abs(moveA) + Math.abs(moveB) < 1e-12) break;
  }
  const settled = Math.abs(a - first) < 2 / SEARCH_SAMPLES && Math.abs(b - second) < 2 / SEARCH_SAMPLES;
  return settled ? [a, b] : [first, second];
} // end refinedPair


/* wrapShare: a share taken into 0 up to 1 on a closed curve; one a hair below 1 is 0. */
function wrapShare(share, closed) {
  if (!closed) return share;
  const wrapped = ((share % 1) + 1) % 1;
  return wrapped > 1 - 1e-9 ? 0 : wrapped;
} // end wrapShare


/* crossingShares: the places where the curve crosses itself, each as [t1, t2], shares of the way round with t1 not
   after t2, in order of t1. Found by search and made exact (see the header). */
function crossingShares(curve, s) {
  const turns = curve.turns ? curve.turns(s) : 1;
  const closed = !curve.open;
  const span = curve.period ? curve.period(s) : 1;      // the share of the way round the search covers
  const points = [];
  for (let i = 0; i < SEARCH_SAMPLES; i++) {
    const share = span * (i + SEARCH_OFFSET) / SEARCH_SAMPLES;
    const here = curveAt(curve, TAU * share * turns, s);
    points.push({ x: SEARCH_SIZE * here.x, y: SEARCH_SIZE * here.y });
  }
  const found = findIntersections([points], { mode: "self", closed, endMargin: 0 });
  const shareOf = (end) => span * (SEARCH_OFFSET + end.segment + end.t) / SEARCH_SAMPLES;
  const segmentOf = (end) => [points[end.segment], points[(end.segment + 1) % points.length]];
  const pairs = [];
  for (const crossing of found.points) {
    const [a1, a2] = segmentOf(crossing.a), [b1, b2] = segmentOf(crossing.b);
    if (crossingAngle(a1, a2, b1, b2) < LEAST_ANGLE) continue;
    const [first, second] = refinedPair(curve, s, shareOf(crossing.a), shareOf(crossing.b));
    const one = wrapShare(first, closed), other = wrapShare(second, closed);
    pairs.push(one <= other ? [one, other] : [other, one]);
  }
  return pairs.sort((p, q) => (p[0] - q[0]) || (p[1] - q[1]));
} // end crossingShares


/* nearestNail: the number of the nail nearest a share, and whether it is on it. shares: the nails' shares from
   nailShares. closed: a closed curve, where a share near 1 is near the first nail. */
function nearestNail(shares, pieces, share, closed) {
  let best = 0, bestGap = Infinity;
  shares.forEach((nail, i) => {
    let gap = Math.abs(nail - share);
    if (closed) gap = Math.min(gap, 1 - gap);
    if (gap < bestGap) { bestGap = gap; best = i; }
  });
  return { index: best, onNail: bestGap < 0.01 / pieces };
} // end nearestNail


/* magicPoints: every magic point of a curve at these settings (s), named, in the order tips, cusps, crossings, each
   kind in order round the curve, and for each the nail nearest it when the curve has steps nails. */
export function magicPoints(curve, steps, s = {}) {
  const declared = curve.magic ? curve.magic(s) : {};
  const { shares: nails, pieces } = nailShares(curve, steps, s);
  const list = [];
  const add = (kind, member, shares) => {
    const share = shares[0];
    list.push({ kind, member, name: kind + " " + member, share, shares, ...nearestNail(nails, pieces, share, !curve.open) });
  };
  for (const kind of ["tip", "cusp"]) {
    (declared[kind] || []).forEach((share, i) => add(kind, i + 1, [share]));
  }
  if (curve.crossings) crossingShares(curve, s).forEach((pair, i) => add("crossing", i + 1, pair));
  return list;
} // end magicPoints
