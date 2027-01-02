// Ideabook · 252. 5 interlocking sweeps.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("5 interlocking sweeps", swirl(5, 0.09, 0.29, 0.3), {
  "background": "#e8e4d4",
  "color": "#6c7a6c",
  "accent": "#3d3d3d",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86
});

export function runPattern() {
  startHint(scriptInfo);
}
