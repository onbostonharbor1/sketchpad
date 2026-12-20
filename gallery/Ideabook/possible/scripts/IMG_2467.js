// Ideabook · IMG_2467. 4-bay wave stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("4-bay wave stitching", strip(4, "wave", 1), {
  "background": "#e8590c",
  "color": "#111111",
  "height": 0.72,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
