/* gallery/Ideabook/possible/scripts/IMG_9406.js
   ============================================================
   Hint for IMG_9406.jpg
   ============================================================
   What it seems to be: corner stitches along a lightning-bolt path (a free zigzag), grey on white
   Built from:          zigzagStitch
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, zigzagStitch } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Lightning of corner stitches",
  params: {
    size: 280,
    steps: 16,
    color: "#666666",
    lineWidth: 0.5,
    background: "#f8f5ee"
  },
  controls: {
    size: { widget: "range", label: "Size", min: 80, max: 420, step: 10 },
    steps: { widget: "range", label: "Steps", min: 4, max: 60, step: 1 },
    color: { widget: "color", label: "Color" },
    lineWidth: { widget: "range", label: "Line width", min: 0.25, max: 3, step: 0.25 }
  },
  draw(p) {
    const c = middle(), r = p.size, n = p.steps, col = { color: p.color, lineWidth: p.lineWidth };
    const z = [P(c.x + r * 0.3, c.y - r * 1.1), P(c.x - r * 0.4, c.y), P(c.x + r * 0.3, c.y - r * 0.1), P(c.x - r * 0.3, c.y + r * 1.1)];
    zigzagStitch(z, n, col);
    zigzagStitch(z.map((q) => P(2 * c.x - q.x, q.y)), n, col);
  }
};

export function runPattern() { startHint(scriptInfo); }
