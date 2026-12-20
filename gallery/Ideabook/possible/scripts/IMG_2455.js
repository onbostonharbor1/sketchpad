// Ideabook · IMG_2455. 1-bay weave stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("1-bay weave stitching", strip(1, "weave", 6), {
  "background": "#ffffff",
  "color": "#6b6b6b",
  "height": 0.65,
  "steps": 23,
  "lineWidth": 1.3
});

export function runPattern() {
  startHint(scriptInfo);
}
