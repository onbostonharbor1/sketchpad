// Ideabook · Figure237. 12 stitched sectors.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, fans} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("12 stitched sectors", fans(12,0.67), {
  "background": "#0c0c11",
  "color": "#a096ff",
  "steps": 24,
  "size": 370
});

export function runPattern() {
  startHint(scriptInfo);
}
