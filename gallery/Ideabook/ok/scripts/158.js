// Ideabook · 158. 6 stitched sectors.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, fans} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("6 stitched sectors", fans(6,0.63), {
  "background": "#1a1a1a",
  "color": "#c9b48a",
  "steps": 24,
  "size": 370,
  "width": 0.79
});

export function runPattern() {
  startHint(scriptInfo);
}
