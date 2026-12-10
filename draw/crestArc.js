/* draw/crestArc.js
   ============================================================
   crestArc: the arc between two radial endpoints (10 December, the arc rule
   on the worklist). Pure: points in, points out, nothing drawn.
   ------------------------------------------------------------
   The arc is the circle through the two endpoints a and b whose crest is
   a fixed height above the chord. The crest is on the bisector of the
   angle between the two radials, on the side away from the centre, so the
   triangle from the radials to the crest keeps its perpendicular height as
   the angle changes. Height is in drawing units (Barry's rule: the height
   is a constant).
   A point at fraction t along the arc is an angle about the arc's own
   centre, and on a circle equal angles are equal arc lengths, so no
   arc-length integration is needed.
   Limits, as agreed: the two radials must be equal length; the opening
   must be under 180 degrees (at exactly 180 the bisector has two
   directions). A zero chord gives every point at the one endpoint. These
   are not guarded: a bad input draws something visibly odd.
   ============================================================ */

/* crestArc(centre, a, b, height, steps): steps + 1 points from a (t = 0) to b (t = 1), through the crest. */
export function crestArc(centre, a, b, height, steps) {
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };        // the chord's middle
  const half = Math.hypot(b.x - a.x, b.y - a.y) / 2;           // half the chord
  const len  = Math.hypot(m.x - centre.x, m.y - centre.y);
  const u    = { x: (m.x - centre.x) / len, y: (m.y - centre.y) / len };   // the bisector, away from the centre
  const R    = (half * half + height * height) / (2 * height); // the arc's radius
  const O    = { x: m.x + (height - R) * u.x, y: m.y + (height - R) * u.y }; // the arc's own centre
  const crestAngle = Math.atan2(u.y, u.x);

  // the angle of each end from the crest, taken the short way round, so the arc runs through the crest
  const fromCrest = (p) => {
    let d = Math.atan2(p.y - O.y, p.x - O.x) - crestAngle;
    while (d > Math.PI)   d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    return d;
  };
  const endA = fromCrest(a), endB = fromCrest(b);

  const points = [];
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const angle = crestAngle + endA + t * (endB - endA);
    points.push({ x: O.x + R * Math.cos(angle), y: O.y + R * Math.sin(angle) });
  }
  return points;
} // end crestArc

// end crestArc.js
