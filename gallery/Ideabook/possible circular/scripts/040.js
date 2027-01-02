// Ideabook · 040. 6 stitched sectors.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, fans} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("6 stitched sectors", fans(6,0.64), {
  "background": "#3a2a12",
  "color": "#e6b422",
  "steps": 24,
  "size": 370,
  "width": 0.79
});

export function runPattern() {
  startHint(scriptInfo);
}
