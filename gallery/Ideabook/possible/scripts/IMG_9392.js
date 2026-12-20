// Ideabook · IMG_9392. 1-bay weave stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("1-bay weave stitching", strip(1, "weave", 3), {
  "background": "#111111",
  "color": "#a4dd6b",
  "height": 1,
  "steps": 34,
  "lineWidth": 1.45,
  "accent": "#faf2fc"
});

export function runPattern() {
  startHint(scriptInfo);
}
