// Ideabook · 261b. 3-bay open stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("3-bay open stitching", strip(3, "open", 1), {
  "background": "#3b2414",
  "color": "#fcad6c",
  "height": 0.8,
  "steps": 23,
  "lineWidth": 1,
  "accent": "#ffc291"
});

export function runPattern() {
  startHint(scriptInfo);
}
