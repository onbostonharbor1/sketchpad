// Ideabook · 231. 3 interlocking sweeps.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("3 interlocking sweeps", swirl(3, 0.1, 0.39, 0.25), {
  "background": "#2b2b2b",
  "color": "#9775fa",
  "accent": "#ffa8a8",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86
});

export function runPattern() {
  startHint(scriptInfo);
}
