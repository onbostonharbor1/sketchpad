// Ideabook · 216. Oval of interlocking cells.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, lace} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Oval of interlocking cells", lace(8,3), {
  "background": "#1c1c1c",
  "color": "#d0bfff",
  "width": 0.82,
  "steps": 48
});

export function runPattern() {
  startHint(scriptInfo);
}
