// Ideabook · IMG_2656. 8 stitched sectors.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, fans} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("8 stitched sectors", fans(8,0.66), {
  "background": "#111111",
  "color": "#c8a45a",
  "steps": 24,
  "size": 370,
  "width": 0.79
});

export function runPattern() {
  startHint(scriptInfo);
}
