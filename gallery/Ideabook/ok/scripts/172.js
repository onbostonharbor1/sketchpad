// Ideabook · 172. 3-bay spine stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("3-bay spine stitching", strip(3, "spine", 1), {
  "background": "#ffffff",
  "color": "#444444",
  "height": 0.6,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
