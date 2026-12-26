/* utilities/artifacts/templates/templateRadials.js
   ============================================================
   Template Radials: a draw registry object (registry name templateRadials)
   ============================================================
   Lines from one centre, out to an ellipse (Barry, 25 December). Each line
   ends where the Ellipse shape would put its point for the same count and
   Height / width (equalAngleEllipse), so the two match when laid together. The
   angles between the lines are equal when Height / width is 1.

   Handles (params.points): the centre. In a figure, Move X and Move Y are the ones every layer has.
   Lines: how many, 3 or more. Points: how many on each line.
   Each line is noted as an arm (noteArm), so Figures can attach to its points.
   ============================================================ */

import { drawLine }       from "/draw/drawUtilities.js";
import { noteArm }        from "/draw/infrastructure.js";
import { curvePoints, equalAngleEllipse } from "/draw/curves.js";
import { TEMPLATE_COLOR, drawAttachMarker, lerpPoint } from "../artifactShared.js";

export default {
  params: {
    lines:  8,
    steps:  10,
    size:   150,
    ratio:  1,
    color:  TEMPLATE_COLOR,
    points: []
  },
  controls: {
    lines: { widget: "range", min: 3, max: 72, step: 1, label: "Lines" },
    steps: { widget: "macro", type: "steps", label: "Points", min: 1, max: 120 },
    size:  { widget: "macro", type: "radius", label: "Size" },
    ratio: { widget: "range", min: 0.1, max: 2, step: 0.05, label: "Height / width" },
    color: { widget: "macro", type: "color" }
  },

  /* init: a new template gets its centre. */
  init() {
    const p = this.params;
    if (!p.points.length) p.points.push({ x: 400, y: 400 });
  },

  update() {},

  draw() {
    const p = this.params;
    const centre = p.points[0];
    const steps = Math.max(1, Math.round(Number(p.steps)));
    const ends = curvePoints(equalAngleEllipse, centre, p.size, p.lines, { ratio: p.ratio });
    ends.forEach((end, k) => {
      noteArm({ id: "line" + (k + 1), a: { ...centre }, b: { ...end }, steps, from: 0, to: steps });
      drawLine(centre, end, p.color, 1.5);
      for (let i = 1; i <= steps; i++) drawAttachMarker(lerpPoint(centre, end, i / steps), p.color);
    });
    drawAttachMarker(centre, p.color);
  }
};
