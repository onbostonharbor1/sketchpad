/* utilities/artifacts/templates/templateCurve.js
   ============================================================
   Template Curve: a draw registry object (registry name templateCurve)
   ============================================================
   A curve that fits between two ends. Its two end handles can be attached
   to a framework, and the curve works itself out between them.

   Handles (params.points): its two ends. Nothing else to drag.
   Bulge: how far it bows from the straight line between the ends, as a
     percentage of that line's length (negative bows the other way).
   Skew: leans the bow toward one end (negative toward end 1).
   Points: how many nails, spaced evenly by distance along the curve.
   The nails are noted as one arm (noteArm), so Figures can attach to them.
   ============================================================ */

import { drawLine }        from "/draw/drawUtilities.js";
import { resampled }       from "/draw/shapers.js";
import { noteArm, armOfPoints } from "/draw/infrastructure.js";
import { TEMPLATE_COLOR, drawAttachMarker } from "../artifactShared.js";

const FINE = 200;      // samples along the Bezier before resampling

/* bezierAt: the cubic Bezier from a to b with controls c1, c2, at u (0..1). */
function bezierAt(a, c1, c2, b, u) {
  const v = 1 - u;
  return {
    x: v * v * v * a.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * b.x,
    y: v * v * v * a.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * b.y
  };
} // end bezierAt

/* controlsOf: the two control points. The bow's height is Bulge x length; a cubic's peak
   is 3/4 of its controls' offset, hence the 4/3. */
function controlsOf(p) {
  const [a, b] = p.points;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const nx = dy / len, ny = -dx / len;
  const h  = (p.bulge / 100) * len * 4 / 3;
  const s  = p.skew / 100;
  const at = (f) => ({ x: a.x + dx * f + nx * h, y: a.y + dy * f + ny * h });
  return [at(1 / 3 + s), at(2 / 3 + s)];
} // end controlsOf

/* nailPoints: p.nails points, evenly by distance along the curve. */
function nailPoints(p) {
  const [a, b] = p.points;
  const [c1, c2] = controlsOf(p);
  const fine = [];
  for (let i = 0; i <= FINE; i++) fine.push(bezierAt(a, c1, c2, b, i / FINE));
  return resampled(fine, p.nails);
} // end nailPoints

export default {
  params: {
    bulge:  30,
    skew:   0,
    nails:  12,
    color:  TEMPLATE_COLOR,
    points: []
  },
  controls: {
    bulge: { widget: "range", min: -100, max: 100, step: 1, label: "Bulge (%):" },
    skew:  { widget: "range", min: -40,  max: 40,  step: 1, label: "Skew (%):" },
    nails: { widget: "range", min: 2,    max: 60,  step: 1, label: "Points:" },
    color: { widget: "colorPicker", label: "Color:" }
  },

  init() {
    const p = this.params;
    if (!p.points.length) p.points.push({ x: 200, y: 500 }, { x: 600, y: 500 });
  },

  update() {},

  draw() {
    const p = this.params;
    const [a, b] = p.points;
    const [c1, c2] = controlsOf(p);
    const nails = nailPoints(p);
    noteArm(armOfPoints("curve", nails, false));
    let prev = a;
    for (let i = 1; i <= FINE / 2; i++) {
      const next = bezierAt(a, c1, c2, b, i / (FINE / 2));
      drawLine(prev, next, p.color, 1.5);
      prev = next;
    }
    for (const nail of nails) drawAttachMarker(nail, p.color);
  }
};
