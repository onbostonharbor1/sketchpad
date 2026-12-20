// Ideabook · IMG_2456. 3-bay wave stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("3-bay wave stitching", strip(3, "wave", 1), {
  "background": "#c08a5a",
  "color": "#f1f3f5",
  "height": 0.85,
  "steps": 40,
  "lineWidth": 1.55
});

export function runPattern() {
  startHint(scriptInfo);
}
