/* draw/shapers.js
   ============================================================
   Shapers: things you can do to an array of points
   ============================================================
   A shaper takes an array of points and returns a new array. It never
   changes the array it was given and never draws. Points keep everything
   they carry: a Point stays a Point, and a z value (depth, for later)
   rides along untouched, because each moved point is a copy of the old
   one with only x and y changed.

   How they fit together: make points (linePoints, arcPoints, or any
   object's own arrays), rearrange or reshape them with these, then hand
   the result to a connector (draw/connectors.js), which pairs them up.
   For example:
       pairwise(part(A, 0, 10), reversed(B))
   Each step can be looked at on its own in the debugger.

   In StringThing's way, nothing is refused. A range past the end gives
   what exists; a step of 0 is treated as 1; an empty array gives an
   empty array.

   FUNCTIONS (alphabetical)
     arcPoints(c, r, fromDeg, toDeg, n)  n+1 points along an arc
     biased(pts, bias, closed, count)  the points placed again along the path so they bunch toward one end (Spacing bias); unchanged at 0
     everyNth(pts, n, start)    every nth point, beginning at start
     fourierFiltered(pts, from, to)  a closed loop rebuilt from only the harmonics from..to (low-, high- or band-pass)
     fourierSmoothed(pts, keep) a closed loop with only its lowest `keep` harmonics (rounds off corners)
     fourierTerms(pts, keep, from)  the loop's harmonics as { freq, re, im } (the circles of the epicycle picture)
     inside(pts, shape)         the points inside a closed shape (an array of corners)
     isInside(p, shape)         is point p inside the closed shape?
     jittered(pts, amount, mode, seed, closed, detail, distribution)  every point moved a random amount (xy, tangent, radial) or by smooth wobbles (smooth), evenly or by a bell curve, the same every time for one seed
     closePairs(pts, minDist)   the index pairs [i, j] of points closer together than minDist
     linePoints(a, b, steps)    steps+1 points evenly from a to b
     makeRandom(seed)           a seeded random number generator: each call gives the next number from 0 up to 1
     outside(pts, shape)        the points outside a closed shape
     mirrored(pts, a, b)        the points reflected across the line a-b
     moved(p, x, y)             a copy of p at x, y (keeps z and the class)
     part(pts, from, to)        points from index from up to (not including) to;
                                negative numbers count from the end
     resampled(pts, n)          n points evenly spaced by distance along the path
     centreOfPoints(pts)        the mean of the points
     movedCorner(points, seen)  the index of the point that was dragged, or -1
     pointAlong(points, upTo, want)  the point a distance along the path
     pulledToward(pts, centre, strength, radius)  each point moved toward the centre by an amount that falls to nothing at the radius (a gravity well)
     runLengths(points)         the distance along the path to each point
     reversed(pts)              the same points, last first
     rotated(pts, c, deg)       turned about c by deg degrees
     rotateStart(pts, k)        the same closed loop, starting at index k
     scaled(pts, c, k)          scaled about c by k
     simplified(pts, tol)       points that change nothing (within tol) dropped
     smoothNoised(pts, amp, seed, every)  points pushed sideways by a smooth, seeded wander along the path
     spacedAtLeast(pts, minDist)  points dropped so that no two kept points are closer than minDist
     translated(pts, dx, dy)    moved by dx, dy
     wavedAlong(pts, amp, cycles, deg)  points slid along the path by a sine wave
     wavedRadial(pts, c, amp, cycles, deg)  points pushed toward or away from c by a sine wave
   ============================================================ */

const RAD = Math.PI / 180;

/* toRadians: degrees to radians. */
export const toRadians = (deg) => deg * RAD;


/* moved: a copy of point p at (x, y). Everything else p carries (its class,
   a z value, a name) is kept. Every shaper makes its points with this. */
export function moved(p, x, y) {
  return Object.assign(Object.create(Object.getPrototypeOf(p)), p, { x, y });
} // end moved


/* movedCorner: the index of the first point that is not where it was in seen, or -1 if none moved. A drag
   moves one corner, so this is the corner that was dragged. */
export function movedCorner(points, seen) {
  return points.findIndex((q, i) => i < seen.length && (Math.abs(q.x - seen[i].x) > 1e-9 || Math.abs(q.y - seen[i].y) > 1e-9));
} // end movedCorner


/* centreOfPoints: the mean of the points; (0, 0) for none. */
export function centreOfPoints(pts) {
  const count = Math.max(1, pts.length);
  return { x: pts.reduce((sum, p) => sum + p.x, 0) / count, y: pts.reduce((sum, p) => sum + p.y, 0) / count };
} // end centreOfPoints


/* runLengths(points): { upTo, total }: upTo[i] is the distance along the path from the first point to point i,
   total the whole length, 1 for a path of no length. */
export function runLengths(points) {
  const upTo = [0];
  for (let i = 1; i < points.length; i++) {
    upTo.push(upTo[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  }
  return { upTo, total: upTo[upTo.length - 1] || 1 };      // 1: safe to divide by for a path of no length
} // end runLengths


/* pointAlong(points, upTo, want): the point the distance want along the path, upTo being runLengths' distances.
   The one place a point is found by distance. */
export function pointAlong(points, upTo, want) {
  let low = 1, high = points.length - 1;                 // the first point at or past want ends the piece
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (upTo[middle] < want) low = middle + 1;
    else high = middle;
  }
  const a = points[low - 1], b = points[low];
  const piece = upTo[low] - upTo[low - 1];
  const f = piece > 0 ? (want - upTo[low - 1]) / piece : 0;
  return moved(a, a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f);
} // end pointAlong


/* linePoints: steps+1 points evenly spaced from a to b, both ends included.
   The first point is a copy of a, so a's extra values (z) carry along. */
export function linePoints(a, b, steps = 10) {
  const n = Math.max(1, Math.round(steps));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(moved(a, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t));
  }
  return out;
} // end linePoints


/* arcPoints: n+1 points along a circular arc about centre c, radius r, from
   fromDeg to toDeg (degrees, clockwise on the canvas because y points down). */
export function arcPoints(c, r, fromDeg, toDeg, n = 10) {
  const steps = Math.max(1, Math.round(n));
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const a = (fromDeg + (toDeg - fromDeg) * i / steps) * RAD;
    out.push(moved(c, c.x + r * Math.cos(a), c.y + r * Math.sin(a)));
  }
  return out;
} // end arcPoints


/* reversed: the same points in the opposite order. */
export function reversed(pts) {
  return [...pts].reverse();
} // end reversed


/* part: the points from index `from` up to, but not including, index `to`.
   A negative index counts back from the end (-1 is the last point), as in
   JavaScript's slice. Past the end you get what exists. */
export function part(pts, from = 0, to = pts.length) {
  return pts.slice(from, to);
} // end part


/* everyNth: every nth point, beginning at index `start`. n below 1 counts as 1. */
export function everyNth(pts, n = 2, start = 0) {
  const step = Math.max(1, Math.round(n));
  const out = [];
  for (let i = Math.max(0, Math.round(start)); i < pts.length; i += step) out.push(pts[i]);
  return out;
} // end everyNth


/* rotateStart: treat the points as a closed loop and start it at index k.
   k may be negative or larger than the length; it wraps. */
export function rotateStart(pts, k = 0) {
  const n = pts.length;
  if (n === 0) return [];
  const s = ((Math.round(k) % n) + n) % n;
  return pts.slice(s).concat(pts.slice(0, s));
} // end rotateStart


/* translated: every point moved by dx, dy. */
export function translated(pts, dx = 0, dy = 0) {
  return pts.map((p) => moved(p, p.x + dx, p.y + dy));
} // end translated


/* rotated: every point turned about centre c by deg degrees. */
export function rotated(pts, c, deg = 0) {
  const a = deg * RAD, cos = Math.cos(a), sin = Math.sin(a);
  return pts.map((p) => moved(p,
    c.x + (p.x - c.x) * cos - (p.y - c.y) * sin,
    c.y + (p.x - c.x) * sin + (p.y - c.y) * cos));
} // end rotated


/* turnedAboutMiddle: the points turned by deg degrees about their mean (a Line's ends about its middle). */
export function turnedAboutMiddle(pts, deg = 0) {
  return rotated(pts, centreOfPoints(pts), deg);
} // end turnedAboutMiddle


/* scaled: every point moved toward or away from centre c by factor k. */
export function scaled(pts, c, k = 1) {
  return pts.map((p) => moved(p, c.x + (p.x - c.x) * k, c.y + (p.y - c.y) * k));
} // end scaled


/* mirrored: every point reflected across the line through a and b.
   If a and b are the same point, the points come back unchanged. */
export function mirrored(pts, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
  if (len2 === 0) return [...pts];
  return pts.map((p) => {
    const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;   // foot of the perpendicular
    const fx = a.x + t * dx, fy = a.y + t * dy;
    return moved(p, 2 * fx - p.x, 2 * fy - p.y);
  });
} // end mirrored


/* fourierTerms: the harmonics of a closed loop of points, by the discrete Fourier transform. The loop is read as
   complex numbers (x + iy), n of them, taken as one turn of a repeating curve. Harmonic f is a circle turning f
   times per loop, with size and start angle in (re, im): the loop's point k is the sum, over the harmonics, of
   (re + i im) times e^(i 2 pi f k / n), divided by n. Frequency 0 is the centre of the loop. Positive f turn one
   way and negative f the other. The terms returned are those with from <= |f| <= keep (from 0 includes the centre;
   from 1 leaves it out). Added 22 December 2026 (Barry: Fourier transforms, perhaps as post-processing for
   Parametrics). */
export function fourierTerms(pts, keep = 8, from = 0) {
  const n = pts.length;
  if (n === 0) return [];
  const most = Math.min(Math.max(0, Math.round(keep)), Math.floor((n - 1) / 2));
  const least = Math.max(0, Math.round(from));
  const terms = [];
  for (let f = -most; f <= most; f++) {
    if (Math.abs(f) < least) continue;
    let re = 0;
    let im = 0;
    for (let k = 0; k < n; k++) {
      const angle = -2 * Math.PI * f * k / n;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      re += pts[k].x * c - pts[k].y * s;
      im += pts[k].x * s + pts[k].y * c;
    }
    terms.push({ freq: f, re: re / n, im: im / n });
  }
  return terms;
} // end fourierTerms


/* fourierFiltered: the loop rebuilt from only the harmonics with from <= |f| <= to. from 0 and to 3 is a low-pass
   (the broad shape: corners and wiggles go); from 4 and to 100 is a high-pass (only the fine detail, around the
   origin: the loop's centre is not in it); both in the middle is a band. A shaper like the others: a new array,
   each point a moved copy of the old one, nothing drawn. */
export function fourierFiltered(pts, from = 0, to = 8) {
  const n = pts.length;
  if (n < 3) return [...pts];
  const terms = fourierTerms(pts, to, from);
  const out = [];
  for (let k = 0; k < n; k++) {
    let x = 0;
    let y = 0;
    for (const t of terms) {
      const angle = 2 * Math.PI * t.freq * k / n;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      x += t.re * c - t.im * s;
      y += t.re * s + t.im * c;
    }
    out.push(moved(pts[k], x, y));
  }
  return out;
} // end fourierFiltered


/* fourierSmoothed: the same loop of points with only its lowest `keep` harmonics, so sharp corners and small
   wiggles go and the broad shape stays. keep 1 is a circle or ellipse about the loop's centre; a large keep gives
   the loop back. The loop is closed: the last point joins the first. Works on any array of points, a Parametric
   curve's included. */
export function fourierSmoothed(pts, keep = 8) {
  return fourierFiltered(pts, 0, keep);
} // end fourierSmoothed


/* resampled: n points spaced evenly by distance along the path the points
   make (corner to corner, not closed). The first and last points are kept.
   Useful to give two arms the same number of points before stitching. */
export function resampled(pts, n = 10) {
  const count = Math.max(2, Math.round(n));
  if (pts.length < 2) return [...pts];

  const { upTo, total } = runLengths(pts);
  if (upTo[upTo.length - 1] === 0) return Array.from({ length: count }, () => pts[0]);
  return Array.from({ length: count }, (_, k) => pointAlong(pts, upTo, total * k / (count - 1)));
} // end resampled


/* simplified: drop points that change nothing. A point is dropped when it
   lies within tol of the straight line joining the points either side of
   it (the Ramer-Douglas-Peucker method). The ends are always kept. */
export function simplified(pts, tol = 0.25) {
  if (pts.length < 3) return [...pts];
  const keep = new Array(pts.length).fill(false);
  keep[0] = keep[pts.length - 1] = true;
  markFarthest(pts, 0, pts.length - 1, tol, keep);
  return pts.filter((p, i) => keep[i]);
} // end simplified


/* markFarthest: the working part of simplified. Between first and last,
   find the point farthest from the line first-last; if it is farther than
   tol, keep it and look again on each side of it. */
function markFarthest(pts, first, last, tol, keep) {
  const a = pts[first], b = pts[last];
  let far = -1, farDist = tol;
  for (let i = first + 1; i < last; i++) {
    const d = distanceToLine(pts[i], a, b);
    if (d > farDist) { far = i; farDist = d; }
  }
  if (far < 0) return;
  keep[far] = true;
  markFarthest(pts, first, far, tol, keep);
  markFarthest(pts, far, last, tol, keep);
} // end markFarthest


/* distanceToLine: how far p is from the line through a and b
   (from a itself if a and b are the same point). */
function distanceToLine(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  if (len === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  return Math.abs(dy * p.x - dx * p.y + b.x * a.y - b.y * a.x) / len;
} // end distanceToLine

/* isInside: is point p inside the closed shape whose corners are given in
   order? (The even-odd rule: count how many edges a line from p to the
   right crosses; odd means inside.) A point exactly on an edge may count
   either way. A shape with fewer than three corners has no inside. */
export function isInside(p, shape) {
  if (shape.length < 3) return false;
  let crossings = 0;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const a = shape[i], b = shape[j];
    const straddles = (a.y > p.y) !== (b.y > p.y);
    if (straddles && p.x < a.x + (p.y - a.y) * (b.x - a.x) / (b.y - a.y)) crossings++;
  }
  return crossings % 2 === 1;
} // end isInside


/* inside: only the points inside the shape (nails within a boundary,
   or a pattern trimmed to a frame). */
export function inside(pts, shape) {
  return pts.filter((p) => isInside(p, shape));
} // end inside


/* outside: only the points outside the shape (a hole left in a pattern). */
export function outside(pts, shape) {
  return pts.filter((p) => !isInside(p, shape));
} // end outside


/* makeRandom: a small seeded random number generator (mulberry32). Each call of it gives the next number from 0 up to
   but not including 1; the same seed gives the same numbers in the same order. */
export function makeRandom(seed = 1) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
} // end makeRandom


/* pathTangent: the unit direction the path is heading at point i, found from the points either side of it. On an
   open path the first and last use their one neighbour; on a closed one (closed true) they use the point at the
   other end, so the direction round the join is the same as anywhere else. Two identical neighbours give (1, 0). */
function pathTangent(pts, i, closed = false) {
  const last = pts.length - 1;
  const before = pts[closed ? (i + last) % pts.length : Math.max(i - 1, 0)];
  const after = pts[closed ? (i + 1) % pts.length : Math.min(i + 1, last)];
  const dx = after.x - before.x;
  const dy = after.y - before.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return { x: 1, y: 0 };
  return { x: dx / length, y: dy / length };
} // end pathTangent


/* wavedRadial: push each point toward or away from the centre c by a sine wave of its place in the array. amp is the
   most a point moves (pixels); cycles is how many full waves fit along the whole array; deg shifts the wave. A
   point at c itself does not move (it has no outward direction). */
export function wavedRadial(pts, c, amp = 1, cycles = 1, deg = 0) {
  return pts.map((p, i) => {
    const push = amp * Math.sin(2 * Math.PI * cycles * (i / pts.length) + deg * RAD);
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0) return moved(p, p.x, p.y);
    return moved(p, p.x + push * dx / distance, p.y + push * dy / distance);
  });
} // end wavedRadial


/* wavedAlong: slide each point forward or back along the path by a sine wave of its place in the array (amp pixels at
   most, cycles waves along the array, deg shifts the wave). Points bunch where the wave slows and spread where it
   speeds up, so the stitching gets denser and sparser. */
export function wavedAlong(pts, amp = 1, cycles = 1, deg = 0) {
  return pts.map((p, i) => {
    const slide = amp * Math.sin(2 * Math.PI * cycles * (i / pts.length) + deg * RAD);
    const direction = pathTangent(pts, i);
    return moved(p, p.x + slide * direction.x, p.y + slide * direction.y);
  });
} // end wavedAlong


/* smoothNoised: push each point sideways (at right angles to the path) by a smooth wander. A random value from
   -amp to +amp is chosen at every `every`th point and the points between follow a smooth curve through them, so
   neighbours move together and the line wanders instead of jittering. The same seed gives the same wander. */
export function smoothNoised(pts, amp = 1, seed = 1, every = 8) {
  const spacing = Math.max(1, Math.round(every));
  const random = makeRandom(seed);
  const knotCount = Math.ceil(pts.length / spacing) + 2;
  const knots = [];
  for (let k = 0; k < knotCount; k++) knots.push((random() * 2 - 1) * amp);
  return pts.map((p, i) => {
    const where = i / spacing;
    const k = Math.floor(where);
    const t = where - k;
    const ease = (1 - Math.cos(Math.PI * t)) / 2;
    const offset = knots[k] * (1 - ease) + knots[k + 1] * ease;
    const direction = pathTangent(pts, i);
    return moved(p, p.x - offset * direction.y, p.y + offset * direction.x);
  });
} // end smoothNoised


/* wobbled: move each point across the path by an amount that varies smoothly along it, so neighbouring points move
   together and the shape stays one wobbly figure. detail random heights (each from -amount to amount, each one a
   number from -1 to 1 given by the function spread, times amount) are spread evenly along the path and joined by a smooth curve (a cosine ease). On a closed loop the
   last height is the first, so the end meets the start without a step. Called by jittered's smooth mode. */
function wobbled(pts, amount, spread, closed, detail) {
  const wobbles = Math.max(1, Math.round(detail));
  const heights = [];
  for (let k = 0; k <= wobbles; k++) heights.push(spread() * amount);
  if (closed) heights[wobbles] = heights[0];
  return pts.map((p, i) => {
    const share = closed ? i / pts.length : i / Math.max(1, pts.length - 1);
    const where = share * wobbles;
    const k = Math.min(Math.floor(where), wobbles - 1);
    const ease = (1 - Math.cos(Math.PI * (where - k))) / 2;
    const offset = heights[k] * (1 - ease) + heights[k + 1] * ease;
    const direction = pathTangent(pts, i, closed);
    return moved(p, p.x - offset * direction.y, p.y + offset * direction.x);
  });
} // end wobbled


/* bellSpread: the next random number from a bell curve (Gaussian, by the Box-Muller method) scaled so that three
   standard deviations are 1, and kept between -1 and 1. Most numbers are near 0 and an occasional one is near 1 or
   -1; none is further, so a nail cannot land far away. Takes two numbers from the random function given. */
function bellSpread(random) {
  const first = Math.max(random(), 1e-12);
  const second = random();
  const bell = Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second);
  return Math.max(-1, Math.min(1, bell / 3));
} // end bellSpread


/* jittered: move every point a random amount, from 0 to amount pixels either way, the same every time for one seed
   (a redraw does not move the points). The mode says which way: "xy" moves x and y each by their own amount;
   "tangent" slides the point along the path; "radial" (any other value) pushes it across the path, at right angles to
   the direction the neighbouring points give. closed true treats the points as a loop, so the first and last have
   neighbours on both sides. The mode "smooth" is different: the amount is the most a point moves, always across the
   path, and neighbouring points move together, by smooth wobbles (detail of them round a closed loop, or along an open
   path; see wobbled). The distribution is "uniform" (every amount from -amount to amount equally likely) or "bell"
   (a bell curve: most points stay near where they were, an occasional one strays as far as amount, none further; see
   bellSpread). An amount of 0 or less gives the points unchanged. */
export function jittered(pts, amount = 1, mode = "radial", seed = 1, closed = true, detail = 4, distribution = "uniform") {
  if (!(amount > 0)) return pts.map((p) => moved(p, p.x, p.y));
  const random = makeRandom(seed);
  const spread = distribution === "bell" ? () => bellSpread(random) : () => random() * 2 - 1;
  if (mode === "smooth") return wobbled(pts, amount, spread, closed, detail);
  return pts.map((p, i) => {
    const noise = spread() * amount;
    if (mode === "xy") return moved(p, p.x + noise, p.y + spread() * amount);
    const direction = pathTangent(pts, i, closed);
    if (mode === "tangent") return moved(p, p.x + noise * direction.x, p.y + noise * direction.y);
    return moved(p, p.x - noise * direction.y, p.y + noise * direction.x);
  });
} // end jittered


/* biased: the Spacing bias. The points are placed again along the path they make, the share of the way along the
   path of each one raised to a power (1 + 4 * bias, at least 0.05): a bias above 0 crowds them toward the start,
   below 0 toward the end, and 0 gives the points unchanged. count says how many points to place (the default is as
   many as there are); with a different count, even a bias of 0 places them again, evenly by distance, which is how
   a dense run of points becomes a set of nails. The path is the straight pieces between the points (closed true adds
   the piece from the last back to the first), so it follows the shape well only when the points are close together
   or already even by distance (Even spacing 1). */
export function biased(pts, bias = 0, closed = true, count = pts.length) {
  if ((!bias && count === pts.length) || pts.length < 2 || count < 1) return pts.map((p) => moved(p, p.x, p.y));
  const path = closed ? [...pts, pts[0]] : pts;
  const { upTo, total } = runLengths(path);
  const power = Math.max(0.05, 1 + 4 * bias);      // at -0.25 and below the power would be 0 or less
  const placed = [];
  for (let i = 0; i < count; i++) {
    const share = closed ? i / count : i / Math.max(1, count - 1);
    placed.push(pointAlong(path, upTo, Math.pow(share, power) * total));
  }
  return placed;
} // end biased


/* pulledToward: a gravity well. Each point within radius of the centre moves toward it by the share
   strength * (1 - d / radius)^2 of its distance d from the centre: strong near the centre, fading to
   nothing at the radius, and a strength of 1 or less never carries a point past the centre. Points at or
   beyond the radius stay where they are. Negative strength pushes away (a hill). What a point does depends
   only on where it is, and not on where it sits in the list, so two layers' points at the same place move
   identically and welded points stay welded after a reshape (the position-based property in Home > Notes).

   The idea follows the Gravity Well perturbation in ToledoEM's "Flow Field Art Creator"
   (https://github.com/ToledoEM/field_generation), which bends a field about a point. Only a description of it
   was read; none of its code is used. The falloff and the code here are mine. */
export function pulledToward(pts, centre, strength = 0.5, radius = 100) {
  if (!(radius > 0) || !strength) return pts.map((p) => moved(p, p.x, p.y));
  return pts.map((p) => {
    const dx = centre.x - p.x;
    const dy = centre.y - p.y;
    const distance = Math.hypot(dx, dy);
    if (distance >= radius || distance === 0) return moved(p, p.x, p.y);
    const share = strength * (1 - distance / radius) * (1 - distance / radius);
    return moved(p, p.x + dx * share, p.y + dy * share);
  });
} // end pulledToward


/* spacedAtLeast: keep a point only if it is at least minDist from every point already kept, going through the array
   in order. The first point is always kept. This is the nail rule: two nails closer than minDist cannot be built.
   It looks at all kept points, not just the last one, so two parts of a curve that pass close together are also
   thinned. */
export function spacedAtLeast(pts, minDist = 1) {
  const kept = [];
  for (const p of pts) {
    const clear = kept.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= minDist);
    if (clear) kept.push(p);
  }
  return kept;
} // end spacedAtLeast


/* closePairs: every pair of points closer together than minDist, as [i, j] with i less than j. Nothing is changed;
   this is the check that says which nails cannot be built. */
export function closePairs(pts, minDist = 1) {
  const pairs = [];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) < minDist) pairs.push([i, j]);
    }
  }
  return pairs;
} // end closePairs

// end shapers.js
