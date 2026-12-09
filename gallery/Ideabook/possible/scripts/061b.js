/* gallery/Ideabook/possible/scripts/061b.js
   ============================================================
   Hint for 061b.jpg
   ============================================================
   What it seems to be: an eight-pointed star with curving points round an inner star of four, blue
   Built from:          starOfCorners
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, starOfCorners } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Eight-point star round a four-point star",
  params: {
    size: 280,
    steps: 16,
    color: "#1c64c4",
    lineWidth: 0.5,
    background: "#ffffff"
  },
  controls: {
    size: { widget: "range", label: "Size", min: 80, max: 420, step: 10 },
    steps: { widget: "range", label: "Steps", min: 4, max: 60, step: 1 },
    color: { widget: "color", label: "Color" },
    lineWidth: { widget: "range", label: "Line width", min: 0.25, max: 3, step: 0.25 }
  },
  draw(p) {
    const c = middle(), r = p.size, n = p.steps, col = { color: p.color, lineWidth: p.lineWidth };
    starOfCorners(c, r, 8, n, { ...col, inner: r * 0.6, twist: 8 });
    starOfCorners(c, r * 0.5, 4, n, col);
  }
};

export function runPattern() { startHint(scriptInfo); }
