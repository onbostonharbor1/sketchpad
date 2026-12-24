/* gallery/Ideabook/To Build/scripts/032.js
   ============================================================
   Hint for 032.jpg
   ============================================================
   What it seems to be: a diamond (a square on its point) with an eight-pointed star of curve stitches from the centre
   Built from:          polygonCorners, polyline, starOfCorners
   Guessed:             eight points; gold on dark
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, polygonCorners, polyline, starOfCorners } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Diamond with eight-point star",
  params: {
    size: 300,
    points: 8,
    steps: 18,
    lineWidth: 0.6,
    background: "#ffffff"
  },
  controls: {
    size: { widget: "macro", type: "radius", label: "Size" },
    points: { widget: "range", label: "Points", min: 3, max: 16, step: 1 },
    steps: { widget: "macro", type: "steps" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },
  draw(p) {
    const c = middle();
    polyline(polygonCorners(c, p.size, 4, 0), { color: "#222222", lineWidth: 2, close: true });
    starOfCorners(c, p.size, p.points, p.steps, { color: "#b07a2a", lineWidth: p.lineWidth });
  }
};

export function runPattern() { startHint(scriptInfo); }
