/* gallery/Ideabook/ok/scripts/026.js
   ============================================================
   Hint for 026.jpg
   ============================================================
   What it seems to be: a triangle with corner stitches over its whole edges, leaving a round hole
   Built from:          polygonCorners, polygonCornerStitch
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, polygonCorners, polygonCornerStitch } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Stitched triangle",
  params: {
    size: 280,
    steps: 16,
    color: "#3a6e8f",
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
    polygonCornerStitch(polygonCorners(c, r, 3, 0), n, { ...col, full: true });
  }
};

export function runPattern() { startHint(scriptInfo); }
