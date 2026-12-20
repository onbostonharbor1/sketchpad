// Ideabook · IMG_9406. 1-bay weave stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("1-bay weave stitching", strip(1, "weave", 2), {
  "background": "#f8f5ee",
  "color": "#666666",
  "height": 1,
  "steps": 34,
  "lineWidth": 1.45
});

export function runPattern() {
  startHint(scriptInfo);
}
