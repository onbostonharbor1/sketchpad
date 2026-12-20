// Ideabook · IMG_2443. 3-bay wave stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("3-bay wave stitching", strip(3, "wave", 1), {
  "background": "#ffffff",
  "color": "#222222",
  "height": 1,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
