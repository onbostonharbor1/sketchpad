/* gallery/Ideabook/possible/scripts/032.js
   ============================================================
   Hint for 032.jpg
   ============================================================
   What it seems to be: two zigzags facing each other across a band, their corner stitches leaving a row of ovals; black on white
   Built from:          zigzagPoints, zigzagStitch
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, zigzagPoints, zigzagStitch } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Row of ovals between zigzags",
  params: {
    size: 280,
    steps: 16,
    color: "#222222",
    lineWidth: 0.5,
    background: "#ffffff",
    teeth: 4,
    height: 200
  },
  controls: {
    size: { widget: "range", label: "Size", min: 80, max: 420, step: 10 },
    steps: { widget: "range", label: "Steps", min: 4, max: 60, step: 1 },
    color: { widget: "color", label: "Color" },
    lineWidth: { widget: "range", label: "Line width", min: 0.25, max: 3, step: 0.25 },
    teeth: { widget: "range", label: "Teeth", min: 1, max: 16, step: 1 },
    height: { widget: "range", label: "Tooth height", min: 20, max: 400, step: 5 }
  },
  draw(p) {
    const c = middle(), r = p.size, n = p.steps, col = { color: p.color, lineWidth: p.lineWidth };
    const a = zigzagPoints(P(c.x, c.y - p.height * 0.3), r * 2.6, p.height, p.teeth);
    zigzagStitch(a, n, col); zigzagStitch(a.map((q) => P(q.x, 2 * c.y - q.y)), n, col);
  }
};

export function runPattern() { startHint(scriptInfo); }
