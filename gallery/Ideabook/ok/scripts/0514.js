/* gallery/Ideabook/ok/scripts/0514.js
   ============================================================
   Hint for 0514.jpg
   ============================================================
   What it seems to be: the same chords on an ellipse (Barry's own page, 'Stitch2: Ellipse Curve Stitching')
   Built from:          circlePoints, chords
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, circlePoints, chords } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Chords in an ellipse",
  params: {
    size: 280,
    color: "#1c7ed6",
    lineWidth: 0.5,
    background: "#ffffff",
    steps: 200,
    skip: 71
  },
  controls: {
    size: { widget: "range", label: "Size", min: 80, max: 420, step: 10 },
    color: { widget: "color", label: "Color" },
    lineWidth: { widget: "range", label: "Line width", min: 0.25, max: 3, step: 0.25 },
    steps: { widget: "range", label: "Steps", min: 10, max: 400, step: 1 },
    skip: { widget: "range", label: "Skip", min: 1, max: 200, step: 1 }
  },
  draw(p) {
    const c = middle(), r = p.size, col = { color: p.color, lineWidth: p.lineWidth };
    chords(circlePoints(c, r * 0.75, p.steps, { ry: r }), { ...col, skip: p.skip });
  }
};

export function runPattern() { startHint(scriptInfo); }
