// Ideabook · IMG_9390. 2-bay wave stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("2-bay wave stitching", strip(2, "wave", 1), {
  "background": "#4a2c1a",
  "color": "#ea2139",
  "height": 0.62,
  "steps": 55,
  "lineWidth": 2,
  "accent": "#ffde97"
});

export function runPattern() {
  startHint(scriptInfo);
}
