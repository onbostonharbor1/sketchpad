/* draw/curves.js
   ============================================================
   The curve library and the shape palette: points on each curve or shape
   ============================================================
   Each curve is defined by its equations and sampled by curvePoints(). Each
   ...Points function gives the points of one curve or shape, centred on c,
   sized by r (roughly its radius in pixels), n points in all. A curve's
   points are evenly spaced in its own parameter, a shape's by distance.
   They only compute points: no drawing, no state. The registry objects in drawRegistry/ (made by
   draw/ringShared.js) stitch these points with the connectors in
   draw/connectors.js.

   Points are plain { x, y }. Nothing is refused: odd settings give odd
   curves (a rose with k = 0 is a dot; a superellipse exponent of 0.2 is a
   thin star).

   Each curve can also say where its magic points are (tips, cusps; see magic and crossings below); nailShares says
   where the nails fall.
   curveLibrary is every curve by name (rose, lissajous ...), for an object that lets the person choose one.

   FUNCTIONS (alphabetical)
     curveAt(curve, t, s)                 the point of a curve at parameter t, on a circle of radius 1
     curvePoints(curve, c, r, n, s)       n points of a curve given by its equations
     nailShares(curve, n, s)              where each of n nails falls along a curve, as shares of the way round
     astroidPoints(c, r, n)               a four-cusped star (hypocycloid of 4)
     cardioidPoints(c, r, n)              a heart shape (epicycloid of 1)
     ellipsePoints(c, r, n, s)            an ellipse; s.ratio is height / width
     epicycloidPoints(c, r, n, s)         a circle rolling outside a circle: s.lobes cusps
     hypocycloidPoints(c, r, n, s)        a circle rolling inside a circle: s.cusps cusps
     limaconPoints(c, r, n, s)            a limacon; s.loop (0 to 2) sets the inner loop
     lissajousPoints(c, r, n, s)          x = sin(a t + phase), y = sin(b t): s.a, s.b, s.phase (degrees), s.xScale, s.yScale
     polygonPoints(c, r, n, s)            a regular polygon, s.sides sides, points spread along the sides
     rectanglePoints(c, r, n, s)          a rectangle; s.ratio is height / width; points along the sides
     rosePoints(c, r, n, s)               a rose r = cos(k t): s.k petals (k odd), 2k petals (k even)
     archimedeanSpiralPoints(c, r, n, s)             an Archimedean spiral, s.turns turns, out to r (not closed)
     arcPoints(c, r, n, s)                a circular arc (not closed): s.arcCentre is its middle, s.arcLength its length, both in degrees
     superellipsePoints(c, r, n, s)       |x|^p + |y|^p = 1: s.power (2 a circle, 4 a squircle, below 1 a star)
   ============================================================ */

import { createNodes } from "./createNodes.js";

const TAU = 2 * Math.PI;
const RAD = Math.PI / 180;


/* A curve is defined by its equations, on a circle of radius 1: x(t, s) and y(t, s), or r(t, s) for a polar
   one, s being the object's settings. turns(s): how many full turns t runs through (1 if not given).
   open: the curve does not come back to its start. */

/* curveAt: the point of a curve at parameter t, on a circle of radius 1: from its x and y equations, or from r(t) for
   a polar one. The one place a curve's equations become a point. */
export function curveAt(curve, t, s = {}) {
  if (curve.r) {
    const radius = curve.r(t, s);
    return { x: radius * Math.cos(t), y: radius * Math.sin(t) };
  }
  return { x: curve.x(t, s), y: curve.y(t, s) };
} // end curveAt


/* A curve may also say where its magic points are (draw/magicPoints.js names them):
   magic(s)    { tip: [shares], cusp: [shares] }, each share a place on the curve as a fraction of the way round it, 0 up
               to (not including) 1, in the curve's own parameter t. A kind it does not have is left out, so {} says that
               it has none at these settings. A tip is an extreme (the top of a petal, a place it turns back); a cusp is
               a sharp point.
   crossings   true when the curve can cross itself (found by search, since where depends on the settings), false when
               it never does.
   period(s)   optional: the share of the way round after which the curve repeats itself (an odd rose, going round
               twice, repeats after 0.5). The search for crossings looks along one period only, since a curve running
               over itself does not cross itself. */

/* roundShares: a list of places on a curve as fractions of the way round, each taken into 0 up to 1, sorted, with
   repeats dropped. */
function roundShares(list) {
  const wrapped = list.map((x) => ((x % 1) + 1) % 1).sort((p, q) => p - q);
  return wrapped.filter((x, i) => i === 0 || x - wrapped[i - 1] > 1e-9);
} // end roundShares


/* wholeAtLeast: the setting as a number if it is a whole number of at least the lowest, otherwise null. */
function wholeAtLeast(value, lowest) {
  const n = Number(value);
  return Number.isInteger(n) && n >= lowest ? n : null;
} // end wholeAtLeast


/* distanceFractions: a function from a share of the curve's length (0 to 1) to the share of its parameter t
   (0 to 1) that reaches that far, found by walking the curve in small steps and adding up the distance. It is
   how nails are placed evenly by distance instead of evenly in t. The curve is measured on a circle of
   radius 1, so the answer does not depend on its size. */
function distanceFractions(curve, s, turns, pieces) {
  const samples = Math.max(2048, pieces * 16);
  const lengths = new Float64Array(samples + 1);
  let before = null;
  for (let i = 0; i <= samples; i++) {
    const here = curveAt(curve, TAU * i / samples * turns, s);
    lengths[i] = i === 0 ? 0 : lengths[i - 1] + Math.hypot(here.x - before.x, here.y - before.y);
    before = here;
  }
  const total = lengths[samples];
  return (share) => {
    if (!(total > 0)) return share;                        // a dot: nothing to measure
    const want = share * total;
    let low = 0, high = samples;
    while (high - low > 1) {                               // the last sample not past the wanted length
      const mid = (low + high) >> 1;
      if (lengths[mid] <= want) low = mid; else high = mid;
    }
    const span = lengths[high] - lengths[low];
    const inside = span > 0 ? (want - lengths[low]) / span : 0;
    return (low + inside) / samples;
  };
} // end distanceFractions


/* nailShares: where each of n nails of a curve falls along it, as a share of the way round (0 to 1, in the curve's own
   parameter t), and the numbers that went into that: { shares, turns, pieces }. Evenly spaced in t, or, as s.evenSpacing
   goes from 0 to 1, more and more evenly spaced by distance along the curve (0 is the old placing). A closed curve's
   shares stop short of 1 (the last nail is one piece before the start); an open curve's last is 1. */
export function nailShares(curve, n, s = {}) {
  const count = Math.max(curve.open ? 2 : 3, Math.round(n));
  const pieces = curve.open ? count - 1 : count;          // an open curve has a point on each end
  const turns = curve.turns ? curve.turns(s) : 1;
  const evenSpacing = Math.min(1, Math.max(0, Number(s.evenSpacing) || 0));
  const byDistance = evenSpacing > 0 ? distanceFractions(curve, s, turns, pieces) : null;
  const shares = [];
  for (let i = 0; i < count; i++) {
    const even = byDistance ? byDistance(i / pieces) : i / pieces;   // the share of the way round, in t
    shares.push((1 - evenSpacing) * (i / pieces) + evenSpacing * even);
  }
  return { shares, turns, pieces };
} // end nailShares


/* curvePoints: n points of a curve, centred on c and sized by size, placed as nailShares says. The one sampler
   every curve goes through, and the one place a radius becomes x and y. */
export function curvePoints(curve, c, size, n, s = {}) {
  const { shares, turns } = nailShares(curve, n, s);
  return shares.map((share) => {
    const here = curveAt(curve, TAU * share * turns, s);
    return { x: c.x + size * here.x, y: c.y + size * here.y };
  });
} // end curvePoints


/* rose: r = cos(k t). k odd gives k petals, k even 2k petals. */
export const rose = {
  r: (t, s) => Math.cos(Number(s.k ?? 5) * t),
  // the tips of the petals, where |cos(k t)| is 1: k of them for odd k (the curve goes round twice), 2k for even k
  magic: (s) => {
    const k = wholeAtLeast(s.k ?? 5, 1);
    if (!k) return {};
    const count = k % 2 ? k : 2 * k;
    return { tip: roundShares(Array.from({ length: count }, (_, m) => m / (2 * k))) };
  },
  period: (s) => (wholeAtLeast(s.k ?? 5, 1) % 2 ? 0.5 : 1),
  crossings: true
};

/* lissajous: x = sin(a t + phase), y = sin(b t). Small whole numbers for a and b give the familiar figures
   (3 and 2 a pretzel). xScale and yScale (default 1) stretch it across and up, so 0.5 and 1 give a figure half as
   wide as it is tall. */
export const lissajous = {
  x: (t, s) => Math.sin(Number(s.a ?? 3) * t + Number(s.phase ?? 90) * RAD) * Number(s.xScale ?? 1),
  y: (t, s) => Math.sin(Number(s.b ?? 2) * t) * Number(s.yScale ?? 1),
  // the tips: where the figure touches the left and right (x) and the top and bottom (y)
  magic: (s) => {
    const a = wholeAtLeast(s.a ?? 3, 1), b = wholeAtLeast(s.b ?? 2, 1);
    if (!a || !b) return {};
    const phase = Number(s.phase ?? 90) * RAD;
    const across = Array.from({ length: 2 * a }, (_, m) => (Math.PI / 2 + m * Math.PI - phase) / (a * TAU));
    const up = Array.from({ length: 2 * b }, (_, m) => (Math.PI / 2 + m * Math.PI) / (b * TAU));
    return { tip: roundShares([...across, ...up]) };
  },
  crossings: true
};

/* epicycloid: a point on a small circle rolling round the outside of a big one; lobes is how many cusps.
   Scaled so the curve reaches radius 1. */
export const epicycloid = {
  x: (t, s) => { const k = Number(s.lobes ?? 3); return ((k + 1) * Math.cos(t) - Math.cos((k + 1) * t)) / (k + 2); },
  y: (t, s) => { const k = Number(s.lobes ?? 3); return ((k + 1) * Math.sin(t) - Math.sin((k + 1) * t)) / (k + 2); },
  // the cusps (the sharp points, nearest the middle) and the tips of the lobes between them (at radius 1)
  magic: (s) => {
    const k = wholeAtLeast(s.lobes ?? 3, 1);
    if (!k) return {};
    return {
      cusp: roundShares(Array.from({ length: k }, (_, m) => m / k)),
      tip:  roundShares(Array.from({ length: k }, (_, m) => (m + 0.5) / k))
    };
  },
  crossings: true
};

/* hypocycloid: a small circle rolling round the inside of a big one; cusps is how many points the star has
   (3 a deltoid, 4 an astroid). */
export const hypocycloid = {
  x: (t, s) => { const k = Number(s.cusps ?? 3); return ((k - 1) * Math.cos(t) + Math.cos((k - 1) * t)) / Math.max(1, k); },
  y: (t, s) => { const k = Number(s.cusps ?? 3); return ((k - 1) * Math.sin(t) - Math.sin((k - 1) * t)) / Math.max(1, k); },
  // the cusps: the points of the star, at radius 1
  magic: (s) => {
    const k = wholeAtLeast(s.cusps ?? 3, 2);
    if (!k) return {};
    return { cusp: roundShares(Array.from({ length: k }, (_, m) => m / k)) };
  },
  crossings: true
};

/* astroid: the four-cusped star, x = cos^3 t, y = sin^3 t. */
export const astroid = {
  x: (t) => Math.cos(t) ** 3,
  y: (t) => Math.sin(t) ** 3,
  magic: () => ({ cusp: [0, 0.25, 0.5, 0.75] }),
  crossings: false
};

/* cardioid: the heart, r = (1 + cos t) / 2: its cusp at the centre, reaching radius 1 to the right. */
export const cardioid = {
  r: (t) => (1 + Math.cos(t)) / 2,
  magic: () => ({ tip: [0], cusp: [0.5] }),
  crossings: false
};

/* limacon: r = (1 + loop cos t) / (1 + loop). loop 1 is the cardioid, above 1 an inner loop appears, below 1
   a dimpled oval. */
export const limacon = {
  r: (t, s) => { const loop = Number(s.loop ?? 1.5); return (1 + loop * Math.cos(t)) / (1 + Math.abs(loop)); },
  // the far end of the curve (share 0) and the near end (share 0.5): a cusp when loop is 1, else the tip of the dimple or of the inner loop
  magic: (s) => (Math.abs(Number(s.loop ?? 1.5) - 1) < 1e-9 ? { tip: [0], cusp: [0.5] } : { tip: [0, 0.5] }),
  crossings: true
};

/* superellipse: |x|^p + |y|^p = 1. power 2 is a circle, 4 a squircle, 1 a diamond, below 1 a star with
   curved sides. */
const signedPower = (v, s) => Math.sign(v) * Math.abs(v) ** (2 / Math.max(0.05, Number(s.power ?? 4)));
export const superellipse = {
  x: (t, s) => signedPower(Math.cos(t), s),
  y: (t, s) => signedPower(Math.sin(t), s),
  // the four places on the axes: tips of the rounded square, but cusps when the power is below 1 (a star)
  magic: (s) => (Number(s.power ?? 4) < 1 ? { cusp: [0, 0.25, 0.5, 0.75] } : { tip: [0, 0.25, 0.5, 0.75] }),
  crossings: false
};

/* archimedeanSpiral: from the centre out to radius 1 in turns turns. Not closed. */
export const archimedeanSpiral = {
  r: (t, s) => t / (TAU * Number(s.turns ?? 3)),
  turns: (s) => Number(s.turns ?? 3),
  open: true,
  magic: () => ({}),                                       // no tip or cusp: it only winds out
  crossings: false
};


/* arc: a piece of a circle of radius 1 (worklist item 279, Barry 1 January 2027). s.arcCentre (degrees) is the angle of
   the middle of the arc, 0 to the right, going round clockwise on the screen; s.arcLength (degrees, 10 to 270) is how long
   it is. Not closed: a nail on each end, the rest evenly spaced by angle, which on a circle is evenly by distance. */
export const arc = {
  x: (t, s) => Math.cos(arcAngle(t, s)),
  y: (t, s) => Math.sin(arcAngle(t, s)),
  open: true,
  magic: () => ({}),                                       // no tip or cusp: the two ends are its nails
  crossings: false
};

/* arcAngle: the angle, in radians, of the point of the arc at parameter t (0 to 2 pi along it): from the start of the
   arc (its centre less half its length) through the whole length. */
function arcAngle(t, s) {
  const centre = Number(s.arcCentre ?? 270);
  const length = Number(s.arcLength ?? 180);
  return (centre - length / 2 + length * t / TAU) * RAD;
} // end arcAngle


/* curveLibrary: every curve above by name, for the Curve Chooser (drawRegistry/parametrics/curveChooser.js), which holds
   them all in one control. */
export const curveLibrary = { rose, lissajous, epicycloid, hypocycloid, astroid, cardioid, limacon, superellipse, archimedeanSpiral, arc };


/* The points of each curve by name, for code that wants points and not a definition. */
export const rosePoints              = (c, r, n, s) => curvePoints(rose, c, r, n, s);
export const lissajousPoints         = (c, r, n, s) => curvePoints(lissajous, c, r, n, s);
export const epicycloidPoints        = (c, r, n, s) => curvePoints(epicycloid, c, r, n, s);
export const hypocycloidPoints       = (c, r, n, s) => curvePoints(hypocycloid, c, r, n, s);
export const astroidPoints           = (c, r, n, s) => curvePoints(astroid, c, r, n, s);
export const cardioidPoints          = (c, r, n, s) => curvePoints(cardioid, c, r, n, s);
export const limaconPoints           = (c, r, n, s) => curvePoints(limacon, c, r, n, s);
export const superellipsePoints      = (c, r, n, s) => curvePoints(superellipse, c, r, n, s);
export const archimedeanSpiralPoints = (c, r, n, s) => curvePoints(archimedeanSpiral, c, r, n, s);
export const arcPoints              = (c, r, n, s) => curvePoints(arc, c, r, n, s);


/* ellipsePoints: an ellipse of half-width r and half-height r * ratio, its points evenly spaced by distance
   along it (createNodes), as nails should be. */
export function ellipsePoints(c, r, n, s = {}) {
  if (!Number.isFinite(Number(n))) return [];          // no number of points: none
  const ratio = Number(s.ratio ?? 0.6);
  return createNodes({
    numNodes: Math.max(3, Math.round(n)), midpoint: c, ellipse: { a: r * 2, b: r * ratio * 2 },
    rotate: 0, xScale: 1, yScale: 1, spacingBias: 0, jitter: 0
  });
} // end ellipsePoints


/* equalAngleEllipse: the same ellipse as equations, its points evenly spaced in angle. The Radials template
   uses it: its arms must stay at equal angles. */
export const equalAngleEllipse = {
  x: (t) => Math.cos(t),
  y: (t, s) => Number(s.ratio ?? 0.6) * Math.sin(t)
};


/* alongCorners: n points spread evenly by distance round the closed
   outline through the corners given, starting at the first corner. Used by
   the rectangle and the polygon so nails fall evenly along the sides. */
export function alongCorners(corners, n) {
  const count = Math.max(corners.length, Math.round(n));
  const sides = corners.map((a, i) => [a, corners[(i + 1) % corners.length]]);
  const lengths = sides.map(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y));
  const total = lengths.reduce((s, l) => s + l, 0) || 1;
  const out = [];
  for (let i = 0; i < count; i++) {
    let d = total * i / count, k = 0;
    while (k < sides.length - 1 && d > lengths[k]) { d -= lengths[k]; k++; }
    const [a, b] = sides[k], f = lengths[k] ? d / lengths[k] : 0;
    out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
  }
  return out;
} // end alongCorners


/* rectanglePoints: a rectangle of half-width r and half-height r * ratio,
   with n points spread round its sides from the top left corner. */
export function rectanglePoints(c, r, n, s = {}) {
  const h = r * Number(s.ratio ?? 0.6);
  const corners = [{ x: c.x - r, y: c.y - h }, { x: c.x + r, y: c.y - h }, { x: c.x + r, y: c.y + h }, { x: c.x - r, y: c.y + h }];
  return alongCorners(corners, n);
} // end rectanglePoints


/* regularCorners(c, r, sides): the corners of a regular polygon, corners on a circle of radius r about c,
   the first corner at the top. */
export function regularCorners(c, r, sides) {
  const corners = [];
  for (let i = 0; i < sides; i++) {
    const a = -Math.PI / 2 + TAU * i / sides;
    corners.push({ x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) });
  }
  return corners;
} // end regularCorners

/* polygonPoints: a regular polygon of the given number of sides, n points spread round its sides. */
export function polygonPoints(c, r, n, s = {}) {
  const sides = Math.max(3, Math.round(Number(s.sides ?? 5)));
  return alongCorners(regularCorners(c, r, sides), n);
} // end polygonPoints

// end curves.js
