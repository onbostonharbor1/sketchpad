/* gallery/Ideabook/ok/scripts/055.js
   ============================================================
   Hint for 055.jpg
   ============================================================
   What it seems to be: a sixteen-pointed star of long points, pink and white round orange, on a square
   Built from:          starOfCorners
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, starOfCorners } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Sixteen-point star",
  params: {
    size: 280,
    steps: 16,
    color: "#222222",
    lineWidth: 0.5,
    background: "#1a1a1a"
  },
  controls: {
    size: { widget: "macro", type: "radius", label: "Size", max: 420, step: 10 },
    steps: { widget: "macro", type: "steps" },
    color: { widget: "macro", type: "color" },
    lineWidth: { widget: "macro", type: "lineWidth" }
  },
  draw(p) {
    const c = middle(), r = p.size, n = p.steps, col = { color: p.color, lineWidth: p.lineWidth };
    starOfCorners(c, r, 16, n, { ...col, inner: r * 0.3, color: "#ff922b" });
    starOfCorners(c, r * 0.8, 16, n, { ...col, inner: r * 0.25, turn: 11.25, color: "#ffc9c9" });
  }
};

export function runPattern() { startHint(scriptInfo); }
