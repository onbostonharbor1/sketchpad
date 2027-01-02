// Ideabook · IMG_8488. 6-bay spine stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("6-bay spine stitching", strip(6, "spine", 6), {
  "background": "#fffdf8",
  "color": "#111111",
  "height": 1,
  "steps": 12,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
