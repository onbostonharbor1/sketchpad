// Ideabook · IMG_2471. 2-bay mesh stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("2-bay mesh stitching", strip(2, "mesh", 1), {
  "background": "#a5674a",
  "color": "#e9ecef",
  "height": 0.82,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
