// Ideabook · 064a. Concentric stitched cells.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, lace} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Concentric stitched cells", lace(12,4,true), {
  "background": "#ffffff",
  "color": "#222222",
  "steps": 18,
  "lineWidth": 1.25
});

export function runPattern() {
  startHint(scriptInfo);
}
