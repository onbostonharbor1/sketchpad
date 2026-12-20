// Ideabook · 62. Concentric stitched cells.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, lace} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Concentric stitched cells", lace(3,5,false), {
  "background": "#ffffff",
  "color": "#8a2837",
  "steps": 18,
  "lineWidth": 1.25,
  "accent": "#451427"
});

export function runPattern() {
  startHint(scriptInfo);
}
