// Ideabook · 239. 2 interlocking sweeps.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("2 interlocking sweeps", swirl(2, 0.2, 0.31, 0.55), {
  "background": "#e7f5ff",
  "color": "#075180",
  "accent": "#3499ce",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86
});

export function runPattern() {
  startHint(scriptInfo);
}
