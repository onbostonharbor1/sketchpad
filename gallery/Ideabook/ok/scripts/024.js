// Ideabook · 024. 8 stitched sectors.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, fans} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("8 stitched sectors", fans(8,0.7), {
  "background": "#1c1c1c",
  "color": "#d8d0c0",
  "steps": 24,
  "size": 370,
  "width": 0.79
});

export function runPattern() {
  startHint(scriptInfo);
}
