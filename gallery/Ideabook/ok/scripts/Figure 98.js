// Ideabook · Figure 98. Two stitched triangles on a common base.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Two stitched triangles on a common base", strip(2,"spine"), {
  "background": "#fffdf8",
  "color": "#9e5a32",
  "height": 0.67
});

export function runPattern() {
  startHint(scriptInfo);
}
