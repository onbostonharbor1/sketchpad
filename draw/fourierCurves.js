/* draw/fourierCurves.js
   ============================================================
   Fourier Curves: shared pieces of the Fourier gallery scripts
   ============================================================
   The Lissajous Spectrum, Filter, Epicycles and Hybrid scripts (Gallery >
   Scripts > Named parametric) all start from a closed curve taken from
   draw/curves.js, may roughen it, run it through the Fourier shapers in
   draw/shapers.js, and fit the result to the canvas. The pieces they share
   are here, pure: points in, points out, nothing drawn.

   THE CURVES (one choice, three sliders)
   --------------------------------------
   Every script has the same Curve choice and the same three sliders, A, B
   and Phase, which mean something different for each curve:
     Lissajous       A and B are the two frequencies (x = sin(A t + Phase), y = sin(B t))
     Rose            A petals (k = A)
     Epicycloid      A lobes
     Hypocycloid     A cusps
     Limacon         the inner loop is A / 5 (0 to 2)
     Superellipse    the power is A / 2 (2 a circle, 4 a squircle, below 1 a star)
     Cardioid        none
   Added 22 December 2026 (Barry: Fourier on selected Parametrics, Lissajous first).

   FUNCTIONS (alphabetical)
     CURVE_CHOICES              the options for the Curve select
     curveLoop(shape, n, a, b, phase)  n points of the curve, centred on 0, 0, about 1 unit across
     fitFor(pts, w, h, margin)  the scale and offsets that fit the points in a w by h canvas
     fittedToCanvas(pts, w, h, margin) the points scaled and moved to fill a w by h canvas
     rippled(pts, amount, freq, seed)  the loop with a ripple added: its distance from the centre varied
     centreOf(pts)              the mean of the points
   ============================================================ */

import { lissajousPoints, rosePoints, epicycloidPoints, hypocycloidPoints, limaconPoints,
         superellipsePoints, cardioidPoints } from "/draw/curves.js";

export const CURVE_CHOICES = [
  { value: "lissajous",    label: "Lissajous" },
  { value: "rose",         label: "Rose" },
  { value: "epicycloid",   label: "Epicycloid" },
  { value: "hypocycloid",  label: "Hypocycloid" },
  { value: "limacon",      label: "Limacon" },
  { value: "superellipse", label: "Superellipse" },
  { value: "cardioid",     label: "Cardioid" }
];


/* curveLoop: n points of the chosen curve, centred on 0, 0 and about 1 across. a, b and phase are the three
   sliders; what each means is in the header. */
export function curveLoop(shape, n, a = 3, b = 2, phase = 90) {
  const c = { x: 0, y: 0 };
  if (shape === "rose")         return rosePoints(c, 1, n, { k: a });
  if (shape === "epicycloid")   return epicycloidPoints(c, 1, n, { lobes: a });
  if (shape === "hypocycloid")  return hypocycloidPoints(c, 1, n, { cusps: Math.max(3, a) });
  if (shape === "limacon")      return limaconPoints(c, 1, n, { loop: a / 5 });
  if (shape === "superellipse") return superellipsePoints(c, 1, n, { power: a / 2 });
  if (shape === "cardioid")     return cardioidPoints(c, 1, n);
  return lissajousPoints(c, 1, n, { a, b, phase });
} // end curveLoop


/* centreOf: the mean of the points. */
export function centreOf(pts) {
  let x = 0;
  let y = 0;
  for (const p of pts) {
    x += p.x;
    y += p.y;
  }
  return { x: x / Math.max(1, pts.length), y: y / Math.max(1, pts.length) };
} // end centreOf


/* rippled: the loop with a ripple added, so there is fine detail for a filter to take out or keep. Each point is
   pushed away from the loop's centre (or pulled towards it) by amount times a wave that goes freq times round the
   loop, plus, when seed is not 0, a little seeded random jitter of the same size. amount is a fraction of the
   loop's size (0.05 is a ripple a twentieth as tall as the loop). */
export function rippled(pts, amount = 0.05, freq = 20, seed = 0) {
  if (amount === 0 || pts.length < 3) return [...pts];
  const c = centreOf(pts);
  let size = 0;
  for (const p of pts) size = Math.max(size, Math.hypot(p.x - c.x, p.y - c.y));
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return pts.map((p, k) => {
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const d = Math.hypot(dx, dy) || 1;
    let push = Math.sin(2 * Math.PI * freq * k / pts.length);
    if (seed !== 0) push += random() * 2 - 1;
    const move = amount * size * push;
    return { ...p, x: p.x + dx / d * move, y: p.y + dy / d * move };
  });
} // end rippled


/* fitFor: the scale, offsetX and offsetY that fit the points in a w by h canvas inside a margin, keeping their
   proportions, with their bounding box centred. A point (x, y) goes to (x scale + offsetX, y scale + offsetY). */
export function fitFor(pts, w, h, margin = 40) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  const spanX = Math.max(maxX - minX, 1e-9);
  const spanY = Math.max(maxY - minY, 1e-9);
  const scale = Math.min((w - 2 * margin) / spanX, (h - 2 * margin) / spanY);
  return { scale, offsetX: (w - spanX * scale) / 2 - minX * scale, offsetY: (h - spanY * scale) / 2 - minY * scale };
} // end fitFor


/* fittedToCanvas: the points scaled and moved by fitFor. Fit a loop and its filtered copy together (join them into
   one array, fit, split them again) when they must keep their place against each other. */
export function fittedToCanvas(pts, w, h, margin = 40) {
  const fit = fitFor(pts, w, h, margin);
  return pts.map((p) => ({ ...p, x: p.x * fit.scale + fit.offsetX, y: p.y * fit.scale + fit.offsetY }));
} // end fittedToCanvas
