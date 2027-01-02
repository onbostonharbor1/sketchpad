// Ideabook · 229. 2 interlocking sweeps.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("2 interlocking sweeps", swirl(2, 0.03, 0.45, 0.4), {
  "background": "#151515",
  "color": "#ec8834",
  "accent": "#c14d13",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86
});

export function runPattern() {
  startHint(scriptInfo);
}
