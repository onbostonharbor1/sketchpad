/* gallery/Ideabook/ok/scripts/204.js
   ============================================================
   Hint for 204.PNG
   ============================================================
   What it seems to be: a cardioid (times table 2) inside a ring of short chords, red
   Built from:          circlePoints, timesTable, stitchWith
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, circlePoints, timesTable, stitchWith } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Cardioid in a ring",
  params: {
    size: 280,
    color: "#ff1111",
    lineWidth: 0.5,
    background: "#ffffff",
    steps: 200
  },
  controls: {
    size: { widget: "range", label: "Size", min: 80, max: 420, step: 10 },
    color: { widget: "color", label: "Color" },
    lineWidth: { widget: "range", label: "Line width", min: 0.25, max: 3, step: 0.25 },
    steps: { widget: "range", label: "Steps", min: 20, max: 400, step: 1 }
  },
  draw(p) {
    const c = middle(), r = p.size, col = { color: p.color, lineWidth: p.lineWidth };
    const pts = circlePoints(c, r, p.steps, { start: 180 });
    timesTable(pts, { ...col, factor: 2 });
    stitchWith(pts, circlePoints(c, r * 1.08, p.steps, { start: 180 }), { ...col, offset: 15, wrap: true });
  }
};

export function runPattern() { startHint(scriptInfo); }
