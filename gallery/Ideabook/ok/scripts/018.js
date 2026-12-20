// Ideabook · 018. 6 stitched sectors.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, fans} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("6 stitched sectors", fans(6,0.73), {
  "background": "#0c0c11",
  "color": "#f9fafc",
  "steps": 24,
  "size": 370
});

export function runPattern() {
  startHint(scriptInfo);
}
