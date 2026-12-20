// Ideabook · 031. 4-bay spine stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("4-bay spine stitching", strip(4, "spine", 1), {
  "background": "#ffffff",
  "color": "#222222",
  "height": 1,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
