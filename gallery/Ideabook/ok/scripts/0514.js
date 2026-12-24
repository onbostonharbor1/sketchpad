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
    size: { widget: "macro", type: "radius", label: "Size", max: 420, step: 10 },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" },
    steps: { widget: "macro", type: "steps" },
    skip: { widget: "macro", type: "skip", max: 200 }
  },
  draw(p) {
    const c = middle(), r = p.size, col = { color: p.color, lineWidth: p.lineWidth };
    chords(circlePoints(c, r * 0.75, p.steps, { ry: r }), { ...col, skip: p.skip });
  }
};

export function runPattern() { startHint(scriptInfo); }
