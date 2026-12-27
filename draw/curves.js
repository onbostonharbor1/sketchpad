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

   curveLibrary is every curve by name (rose, lissajous ...), for an object that lets the person choose one.

   FUNCTIONS (alphabetical)
     curvePoints(curve, c, r, n, s)       n points of a curve given by its equations
     astroidPoints(c, r, n)               a four-cusped star (hypocycloid of 4)
     cardioidPoints(c, r, n)              a heart shape (epicycloid of 1)
     ellipsePoints(c, r, n, s)            an ellipse; s.ratio is height / width
     epicycloidPoints(c, r, n, s)         a circle rolling outside a circle: s.lobes cusps
     hypocycloidPoints(c, r, n, s)        a circle rolling inside a circle: s.cusps cusps
     limaconPoints(c, r, n, s)            a limacon; s.loop (0 to 2) sets the inner loop
     lissajousPoints(c, r, n, s)          x = sin(a t + phase), y = sin(b t): s.a, s.b, s.phase (degrees)
     polygonPoints(c, r, n, s)            a regular polygon, s.sides sides, points spread along the sides
     rectanglePoints(c, r, n, s)          a rectangle; s.ratio is height / width; points along the sides
     rosePoints(c, r, n, s)               a rose r = cos(k t): s.k petals (k odd), 2k petals (k even)
     archimedeanSpiralPoints(c, r, n, s)             an Archimedean spiral, s.turns turns, out to r (not closed)
     superellipsePoints(c, r, n, s)       |x|^p + |y|^p = 1: s.power (2 a circle, 4 a squircle, below 1 a star)
   ============================================================ */

import { createNodes } from "./createNodes.js";

const TAU = 2 * Math.PI;
const RAD = Math.PI / 180;


/* A curve is defined by its equations, on a circle of radius 1: x(t, s) and y(t, s), or r(t, s) for a polar
   one, s being the object's settings. turns(s): how many full turns t runs through (1 if not given).
   open: the curve does not come back to its start. */

/* distanceFractions: a function from a share of the curve's length (0 to 1) to the share of its parameter t
   (0 to 1) that reaches that far, found by walking the curve in small steps and adding up the distance. It is
   how nails are placed evenly by distance instead of evenly in t. The curve is measured on a circle of
   radius 1, so the answer does not depend on its size. */
function distanceFractions(curve, s, turns, pieces) {
  const samples = Math.max(2048, pieces * 16);
  const lengths = new Float64Array(samples + 1);
  let before = null;
  for (let i = 0; i <= samples; i++) {
    const t = TAU * i / samples * turns;
    const radius = curve.r ? curve.r(t, s) : null;
    const x = curve.r ? radius * Math.cos(t) : curve.x(t, s);
    const y = curve.r ? radius * Math.sin(t) : curve.y(t, s);
    lengths[i] = i === 0 ? 0 : lengths[i - 1] + Math.hypot(x - before.x, y - before.y);
    before = { x, y };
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


/* curvePoints: n points of a curve, centred on c and sized by size, evenly spaced in t, or, as s.evenSpacing
   goes from 0 to 1, more and more evenly spaced by distance along the curve (0 is the old placing). The one sampler
   every curve goes through, and the one place a radius becomes x and y. */
export function curvePoints(curve, c, size, n, s = {}) {
  const count = Math.max(curve.open ? 2 : 3, Math.round(n));
  const pieces = curve.open ? count - 1 : count;          // an open curve has a point on each end
  const turns = curve.turns ? curve.turns(s) : 1;
  const evenSpacing = Math.min(1, Math.max(0, Number(s.evenSpacing) || 0));
  const byDistance = evenSpacing > 0 ? distanceFractions(curve, s, turns, pieces) : null;
  const out = [];
  for (let i = 0; i < count; i++) {
    const even = byDistance ? byDistance(i / pieces) : i / pieces;   // the share of the way round, in t
    const share = (1 - evenSpacing) * (i / pieces) + evenSpacing * even;
    const t = TAU * share * turns;
    const radius = curve.r ? curve.r(t, s) : null;
    const x = curve.r ? radius * Math.cos(t) : curve.x(t, s);
    const y = curve.r ? radius * Math.sin(t) : curve.y(t, s);
    out.push({ x: c.x + size * x, y: c.y + size * y });
  }
  return out;
} // end curvePoints


/* rose: r = cos(k t). k odd gives k petals, k even 2k petals. */
export const rose = {
  r: (t, s) => Math.cos(Number(s.k ?? 5) * t)
};

/* lissajous: x = sin(a t + phase), y = sin(b t). Small whole numbers for a and b give the familiar figures
   (3 and 2 a pretzel). */
export const lissajous = {
  x: (t, s) => Math.sin(Number(s.a ?? 3) * t + Number(s.phase ?? 90) * RAD),
  y: (t, s) => Math.sin(Number(s.b ?? 2) * t)
};

/* epicycloid: a point on a small circle rolling round the outside of a big one; lobes is how many cusps.
   Scaled so the curve reaches radius 1. */
export const epicycloid = {
  x: (t, s) => { const k = Number(s.lobes ?? 3); return ((k + 1) * Math.cos(t) - Math.cos((k + 1) * t)) / (k + 2); },
  y: (t, s) => { const k = Number(s.lobes ?? 3); return ((k + 1) * Math.sin(t) - Math.sin((k + 1) * t)) / (k + 2); }
};

/* hypocycloid: a small circle rolling round the inside of a big one; cusps is how many points the star has
   (3 a deltoid, 4 an astroid). */
export const hypocycloid = {
  x: (t, s) => { const k = Number(s.cusps ?? 3); return ((k - 1) * Math.cos(t) + Math.cos((k - 1) * t)) / Math.max(1, k); },
  y: (t, s) => { const k = Number(s.cusps ?? 3); return ((k - 1) * Math.sin(t) - Math.sin((k - 1) * t)) / Math.max(1, k); }
};

/* astroid: the four-cusped star, x = cos^3 t, y = sin^3 t. */
export const astroid = {
  x: (t) => Math.cos(t) ** 3,
  y: (t) => Math.sin(t) ** 3
};

/* cardioid: the heart, r = (1 + cos t) / 2: its cusp at the centre, reaching radius 1 to the right. */
export const cardioid = {
  r: (t) => (1 + Math.cos(t)) / 2
};

/* limacon: r = (1 + loop cos t) / (1 + loop). loop 1 is the cardioid, above 1 an inner loop appears, below 1
   a dimpled oval. */
export const limacon = {
  r: (t, s) => { const loop = Number(s.loop ?? 1.5); return (1 + loop * Math.cos(t)) / (1 + Math.abs(loop)); }
};

/* superellipse: |x|^p + |y|^p = 1. power 2 is a circle, 4 a squircle, 1 a diamond, below 1 a star with
   curved sides. */
const signedPower = (v, s) => Math.sign(v) * Math.abs(v) ** (2 / Math.max(0.05, Number(s.power ?? 4)));
export const superellipse = {
  x: (t, s) => signedPower(Math.cos(t), s),
  y: (t, s) => signedPower(Math.sin(t), s)
};

/* archimedeanSpiral: from the centre out to radius 1 in turns turns. Not closed. */
export const archimedeanSpiral = {
  r: (t, s) => t / (TAU * Number(s.turns ?? 3)),
  turns: (s) => Number(s.turns ?? 3),
  open: true
};


/* curveLibrary: every curve above by name, for the Curve Chooser (drawRegistry/curves/curveChooser.js), which holds
   them all in one control. */
export const curveLibrary = { rose, lissajous, epicycloid, hypocycloid, astroid, cardioid, limacon, superellipse, archimedeanSpiral };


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
