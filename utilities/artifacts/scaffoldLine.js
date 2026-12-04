/* utilities/artifacts/scaffoldLine.js
   ============================================================
   Scaffold artifact: Line (registry name scaffoldLine)
   ============================================================
   A straight line to hang other layers on, cut into equal parts by
   the Divisions slider. Handles (params.points): its two ends.

   Attach points: the ends and every division point. Outline: the
   whole line (a handle dropped on it between division points slides
   along it).
   ============================================================ */

import { drawLine } from "/draw/drawUtilities.js";
import { SCAFFOLD_COLOR, drawAttachMarker, lerpPoint } from "./artifactShared.js";

export const scaffoldLine = {
  name:        "Line",
  id:          "scaffoldLine",
  version:     1,
  artifact:    true,
  scaffold:    true,
  category:    "artifacts",
  description: "Two ends and equal divisions. Drop a handle on a division point to hold it there, or on the line to slide along it.",
  handleNames: ["end 1", "end 2"],
  interactive: true,
  elements:    null,

  params: {
    divisions: 4,
    color: SCAFFOLD_COLOR,
    points: []
  },
  controls: {
    divisions: { widget: "range", min: 1, max: 20, step: 1, label: "Divisions:" },
    color:     { widget: "colorPicker", label: "Color:" }
  },

  init() {
    const p = this.params;
    if (!p.points.length) p.points.push({ x: 200, y: 600 }, { x: 600, y: 600 });
  },

  update() {},

  infrastructure() {
    const [a, b] = this.params.points, n = this.params.divisions;
    return [{ id: "line", a, b, steps: n, from: 0, to: n, outline: true }];
  },

  attachPoints() {
    const n = this.params.divisions, out = [];
    for (let k = 0; k <= n; k++) out.push({ arm: "line", t: k / n });
    return out;
  },

  draw() {
    const [a, b] = this.params.points, n = this.params.divisions, color = this.params.color;
    drawLine(a, b, color, 1.5);
    for (let k = 0; k <= n; k++) drawAttachMarker(lerpPoint(a, b, k / n), color);
  }
};

// end scaffoldLine.js
