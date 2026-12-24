/* gallery/Ideabook/possible/scripts/030.js
   ============================================================
   Hint for 030.JPG
   ============================================================
   What it seems to be: a four-pointed star of corner stitches, with a small ring of chords in each corner of the square; black on green
   Built from:          starOfCorners, polygonCorners, chords, circlePoints
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, starOfCorners, polygonCorners, chords, circlePoints } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Star with four rings",
  params: {
    size: 280,
    steps: 16,
    color: "#1a1a1a",
    lineWidth: 0.5,
    background: "#b5d96b"
  },
  controls: {
    size: { widget: "macro", type: "radius", label: "Size", max: 420, step: 10 },
    steps: { widget: "macro", type: "steps" },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },
  draw(p) {
    const c = middle(), r = p.size, n = p.steps, col = { color: p.color, lineWidth: p.lineWidth };
    starOfCorners(c, r * Math.SQRT2, 4, n, { ...col, turn: 45 });
    for (const q of polygonCorners(c, r * 0.95, 4, 45)) chords(circlePoints(q, r * 0.18, 20), { ...col, skip: 7 });
  }
};

export function runPattern() { startHint(scriptInfo); }
