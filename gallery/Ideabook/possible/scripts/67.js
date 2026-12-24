/* gallery/Ideabook/possible/scripts/67.js
   ============================================================
   Hint for 67.GIF
   ============================================================
   What it seems to be: a six-pointed star with curving points round a circle, and a smaller six-pointed star inside (as ok/083)
   Built from:          starOfCorners
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, starOfCorners } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Six-point star in six-point star",
  params: {
    size: 280,
    steps: 16,
    color: "#1c4fd8",
    lineWidth: 0.5,
    background: "#ffffff"
  },
  controls: {
    size: { widget: "macro", type: "radius", label: "Size", max: 420, step: 10 },
    steps: { widget: "macro", type: "steps" },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },
  draw(p) {
    const c = middle(), r = p.size, n = p.steps, col = { color: p.color, lineWidth: p.lineWidth };
    starOfCorners(c, r, 6, n, { ...col, inner: r * 0.55, twist: 10 });
    starOfCorners(c, r * 0.45, 6, n, col);
  }
};

export function runPattern() { startHint(scriptInfo); }
