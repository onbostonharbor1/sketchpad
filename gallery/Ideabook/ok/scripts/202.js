/* gallery/Ideabook/ok/scripts/202.js
   ============================================================
   Hint for 202.jpg
   ============================================================
   What it seems to be: a circle of nails with three rings of chords at different skips: a star-like white outer ring, a teal band and a green star in the middle
   Built from:          circlePoints, chords
   Guessed:             sizes, step counts and colours
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, circlePoints, chords } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Three rings of chords",
  params: {
    size: 280,
    steps: 16,
    color: "#222222",
    lineWidth: 0.5,
    background: "#2f2a30"
  },
  controls: {
    size: { widget: "range", label: "Size", min: 80, max: 420, step: 10 },
    steps: { widget: "range", label: "Steps", min: 4, max: 60, step: 1 },
    color: { widget: "color", label: "Color" },
    lineWidth: { widget: "range", label: "Line width", min: 0.25, max: 3, step: 0.25 }
  },
  draw(p) {
    const c = middle(), r = p.size, n = p.steps, col = { color: p.color, lineWidth: p.lineWidth };
    chords(circlePoints(c, r, 40), { ...col, skip: 13, color: "#e9ecef" });
    chords(circlePoints(c, r * 0.6, 40), { ...col, skip: 15, color: "#1098ad" });
    chords(circlePoints(c, r * 0.35, 24), { ...col, skip: 11, color: "#82c91e" });
  }
};

export function runPattern() { startHint(scriptInfo); }
