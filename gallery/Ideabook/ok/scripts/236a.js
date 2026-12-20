// Ideabook · 236a. 2 interlocking sweeps.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("2 interlocking sweeps", swirl(2, 0.12, 0.38, 0.3), {
  "background": "#f8f9fa",
  "color": "#b6081c",
  "accent": "#ffad32",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86
});

export function runPattern() {
  startHint(scriptInfo);
}
