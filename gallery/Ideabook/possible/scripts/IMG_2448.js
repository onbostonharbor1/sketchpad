// Ideabook · IMG_2448. 6-bay bridge stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("6-bay bridge stitching", strip(6, "bridge", 2), {
  "background": "#ffffff",
  "color": "#222222",
  "height": 0.58,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
