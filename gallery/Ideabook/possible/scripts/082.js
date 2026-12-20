// Ideabook · 082. Concentric stitched cells.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, lace} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Concentric stitched cells", lace(8,3,true), {
  "background": "#ffffff",
  "color": "#0d641e",
  "steps": 18,
  "lineWidth": 1.25,
  "accent": "#13522d"
});

export function runPattern() {
  startHint(scriptInfo);
}
