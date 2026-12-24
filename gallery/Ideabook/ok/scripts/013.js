/* gallery/Ideabook/ok/scripts/013.js
   ============================================================
   Hint for 013.jpg
   ============================================================
   What it seems to be: a square with a small corner stitch at each corner (leaving ellipses) and a diamond outline joining the edge mid-points
   Built from:          polygonCorners, polygonCornerStitch, polyline
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, polygonCorners, polygonCornerStitch, polyline } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Square corners and diamond",
  params: {
    size: 280,
    steps: 16,
    color: "#ffffff",
    lineWidth: 0.5,
    background: "#000000"
  },
  controls: {
    size: { widget: "macro", type: "radius", label: "Size", max: 420, step: 10 },
    steps: { widget: "macro", type: "steps" },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },
  draw(p) {
    const c = middle(), r = p.size, n = p.steps, col = { color: p.color, lineWidth: p.lineWidth };
    const sq = polygonCorners(c, r * Math.SQRT2, 4, 45);
    polygonCornerStitch(sq, n, col);
    polyline(polygonCorners(c, r, 4, 0), { ...col, close: true });
  }
};

export function runPattern() { startHint(scriptInfo); }
