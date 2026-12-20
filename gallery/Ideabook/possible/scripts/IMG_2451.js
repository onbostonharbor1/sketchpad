// Ideabook · IMG_2451. 4-bay open stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("4-bay open stitching", strip(4, "open", 1), {
  "background": "#ffffff",
  "color": "#23212a",
  "height": 0.93,
  "steps": 23,
  "lineWidth": 1,
  "accent": "#383840"
});

export function runPattern() {
  startHint(scriptInfo);
}
