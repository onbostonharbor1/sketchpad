// Ideabook · 260a. 3 interlocking sweeps.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("3 interlocking sweeps", swirl(3, 0.06, 0.34, 0.64), {
  "background": "#fffdf8",
  "color": "#794023",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86,
  "accent": "#eeb764"
});

export function runPattern() {
  startHint(scriptInfo);
}
