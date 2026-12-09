/* gallery/Ideabook/ok/scripts/243.js
   ============================================================
   Hint for 243.jpg
   ============================================================
   What it seems to be: a ring of nails with several sets of growing chords crossing, leaving an off-centre hole; natural thread
   Built from:          circlePoints, polyline, growingChords
   Guessed:             the first skip and how fast it grows (small changes move the curl a lot)
   A hint, not a copy: the construction, not the picture.
   ============================================================ */

import { middle, P, startHint, circlePoints, polyline, growingChords } from "/gallery/Ideabook/scripts/ideabookRoutines.js";

export const scriptInfo = {
  title: "Crossing curls",
  params: {
    size: 280,
    color: "#d8c8a8",
    lineWidth: 0.5,
    background: "#2b2b2b",
    steps: 180,
    skip0: 45,
    grow: 0.9,
    color2: "#a89878"
  },
  controls: {
    size: { widget: "range", label: "Size", min: 80, max: 420, step: 10 },
    color: { widget: "color", label: "Color 1" },
    lineWidth: { widget: "range", label: "Line width", min: 0.25, max: 3, step: 0.25 },
    steps: { widget: "range", label: "Steps", min: 20, max: 400, step: 1 },
    skip0: { widget: "range", label: "First skip", min: 1, max: 200, step: 1 },
    grow: { widget: "range", label: "Skip growth", min: 0, max: 2, step: 0.01 },
    color2: { widget: "color", label: "Color 2" }
  },
  draw(p) {
    const c = middle(), r = p.size, col = { color: p.color, lineWidth: p.lineWidth };
    const pts = circlePoints(c, r, p.steps);
    polyline(pts, { ...col, close: true });
    growingChords(pts, { ...col, skip0: p.skip0, grow: p.grow, colors: [p.color, p.color2] });
  }
};

export function runPattern() { startHint(scriptInfo); }
