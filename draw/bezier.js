/* draw/bezier.js
   ============================================================
   Points on a cubic bezier curve, spaced evenly by distance
   ============================================================
   A cubic bezier is given by four points: where it starts (a), where it ends (d), and two control points (b, c)
   that pull it. It only computes points: no drawing, no state. Points are plain { x, y }.

   Nails go on a bezier by distance along it, not by the curve's own parameter t: t runs fast on a flat stretch and
   slowly on a tight bend, so equal steps of t bunch the nails where the curve bends. The curve is measured in
   small steps, the lengths are added up, and each nail is put at its share of the whole length (the same way
   draw/curves.js places nails by distance). The first nail is on a and the last on d.

   Exports: bezierAt, bezierPoints
   ============================================================ */

const MEASURE_STEPS = 2000;   // how finely the curve is measured; the error is far under a pixel


/* bezierAt: the point of the bezier a, b, c, d at parameter t (0 at a, 1 at d). */
export function bezierAt(a, b, c, d, t) {
  const u = 1 - t;
  const wa = u * u * u;
  const wb = 3 * u * u * t;
  const wc = 3 * u * t * t;
  const wd = t * t * t;
  return { x: wa * a.x + wb * b.x + wc * c.x + wd * d.x, y: wa * a.y + wb * b.y + wc * c.y + wd * d.y };
} // end bezierAt


/* bezierPoints: n points (at least 2, the two ends included) of the bezier a, b, c, d, equally far apart along
   it. A bezier whose four points are the same is a dot: n copies of it. */
export function bezierPoints(a, b, c, d, n) {
  const count = Math.max(2, Math.round(Number(n) || 2));
  const lengths = new Float64Array(MEASURE_STEPS + 1);
  let before = bezierAt(a, b, c, d, 0);
  for (let i = 1; i <= MEASURE_STEPS; i++) {
    const here = bezierAt(a, b, c, d, i / MEASURE_STEPS);
    lengths[i] = lengths[i - 1] + Math.hypot(here.x - before.x, here.y - before.y);
    before = here;
  }
  const total = lengths[MEASURE_STEPS];
  const points = [];
  let step = 0;                                              // the last measured step not past the wanted length
  for (let k = 0; k < count; k++) {
    const want = total * k / (count - 1);
    while (step < MEASURE_STEPS - 1 && lengths[step + 1] <= want) step++;
    const span = lengths[step + 1] - lengths[step];
    const inside = span > 0 ? (want - lengths[step]) / span : 0;
    points.push(bezierAt(a, b, c, d, (step + Math.min(1, Math.max(0, inside))) / MEASURE_STEPS));
  }
  return points;
} // end bezierPoints
