// Ideabook · Figure172. 4-bay open stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("4-bay open stitching", strip(4, "open", 2), {
  "background": "#fffdf8",
  "color": "#1f3fff",
  "height": 0.79,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
