// Ideabook · 024. 6-bay wave stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("6-bay wave stitching", strip(6, "wave", 1), {
  "background": "#6b4a32",
  "color": "#d8d0c0",
  "height": 0.45,
  "steps": 40,
  "lineWidth": 1.55
});

export function runPattern() {
  startHint(scriptInfo);
}
