/* utilities/artifacts/scaffoldCurve.js
   ============================================================
   Scaffold artifact: Curve (registry name scaffoldCurve)
   ============================================================
   A curve that fits between two ends (S27, 2026-12-04): attach its two
   end handles to a framework, and the curve works itself out between
   them, following when the framework moves. Barry's "open V template":
   link it to a frame, say how many points, and it just works.

   Handles (params.points): its two ends. Nothing else to drag.

   Shape, by sliders rather than more handles:
     Bulge   how far it bows from the straight line between the ends, as
             a percentage of that line's length (negative bows the
             other way; 0 is straight)
     Skew    leans the bow toward one end (negative toward end 1)
   Underneath it is a cubic Bezier whose two control points are worked
   out from the ends, Bulge and Skew.

   Points: how many nails, spaced evenly along the curve's length (a
   Bezier's own spacing bunches toward the ends, so the curve is sampled
   finely and resampled by distance, draw/shapers.js). Every nail is an
   attach point, and the curve is an outline (a dropped handle slides
   along it).

   Later, if wanted: a middle handle the curve passes through (curve
   fitting), or free control handles.
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { resampled } from "/draw/shapers.js";
import { SCAFFOLD_COLOR, drawAttachMarker } from "./artifactShared.js";

const FINE = 200;      // samples along the Bezier before resampling


/* bezierAt: the cubic Bezier from a to b with controls c1, c2, at u (0..1). */
function bezierAt(a, c1, c2, b, u) {
  const v = 1 - u;
  return {
    x: v * v * v * a.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * b.x,
    y: v * v * v * a.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * b.y
  };
} // end bezierAt


export const scaffoldCurve = {
  name:        "Curve",
  id:          "scaffoldCurve",
  version:     1,
  artifact:    true,
  scaffold:    true,
  category:    "artifacts",
  description: "A curve that fits between two ends. Attach the ends to a framework; Bulge and Skew shape it; Points sets the nails, evenly along it.",
  handleNames: ["end 1", "end 2"],
  interactive: true,
  elements:    null,

  params: {
    bulge:  30,          // percent of the straight distance between the ends
    skew:   0,           // percent, toward end 2 (positive) or end 1 (negative)
    nails:  12,
    color:  SCAFFOLD_COLOR,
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

  // The two control points. The bow's height is Bulge x length; a cubic's
  // peak is 3/4 of its controls' offset, hence the 4/3. The left-hand
  // normal of end 1 -> end 2 is "up" for a positive Bulge.
  controlsOf() {
    const [a, b] = this.params.points;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const nx = dy / len, ny = -dx / len;
    const h  = (this.params.bulge / 100) * len * 4 / 3;
    const s  = this.params.skew / 100;
    const at = (f) => ({ x: a.x + dx * f + nx * h, y: a.y + dy * f + ny * h });
    return [at(1 / 3 + s), at(2 / 3 + s)];
  },

  // The nails: Points of them, evenly by distance along the curve.
  nailPoints() {
    const [a, b] = this.params.points;
    const [c1, c2] = this.controlsOf();
    const fine = [];
    for (let i = 0; i <= FINE; i++) fine.push(bezierAt(a, c1, c2, b, i / FINE));
    return resampled(fine, this.params.nails);
  },

  infrastructure() {
    const nails = this.nailPoints();
    return [{ id: "curve", points: nails, steps: nails.length - 1, from: 0, to: nails.length - 1, outline: true }];
  },

  attachPoints() {
    const n = this.params.nails;
    return Array.from({ length: n }, (v, k) => ({ arm: "curve", t: k / (n - 1) }));
  },

  draw() {
    const [a, b] = this.params.points;
    const [c1, c2] = this.controlsOf();
    const color = this.params.color;
    let prev = a;
    for (let i = 1; i <= FINE / 2; i++) {
      const next = bezierAt(a, c1, c2, b, i / (FINE / 2));
      drawLine(prev, next, color, 1.5);
      prev = next;
    }
    for (const nail of this.nailPoints()) drawAttachMarker(nail, color);
  }
};

// end scaffoldCurve.js
