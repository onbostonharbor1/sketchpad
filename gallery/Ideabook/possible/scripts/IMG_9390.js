/* gallery/Ideabook/possible/scripts/IMG_9390.js
   ============================================================
   Hint for IMG_9390.jpg
   ============================================================
   What it seems to be: a lying chain: corner stitches at the bends of a zigzag laid along the board, crossing a mirror copy; red and white on wood
   Built from:          zigzagPoints, zigzagStitch
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, zigzagPoints, zigzagStitch } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Lying chain of corner stitches",
  params: {
    size: 280,
    steps: 16,
    color: "#222222",
    lineWidth: 0.5,
    background: "#4a2c1a"
  },
  controls: {
    size: { widget: "range", label: "Size", min: 80, max: 420, step: 10 },
    steps: { widget: "range", label: "Steps", min: 4, max: 60, step: 1 },
    color: { widget: "color", label: "Color" },
    lineWidth: { widget: "range", label: "Line width", min: 0.25, max: 3, step: 0.25 }
  },
  draw(p) {
    const c = middle(), r = p.size, n = p.steps, col = { color: p.color, lineWidth: p.lineWidth };
    const a = zigzagPoints(c, r * 2.6, r * 0.5, 2);
    zigzagStitch(a, n, { ...col, colors: ["#a61e4d", "#f1f3f5"] }); zigzagStitch(a.map((q) => P(q.x, 2 * c.y - q.y)), n, { ...col, colors: ["#f1f3f5", "#a61e4d"] });
  }
};

export function runPattern() { startHint(scriptInfo); }
