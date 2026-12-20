// Ideabook · 025. 2-bay open stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("2-bay open stitching", strip(2, "open", 1), {
  "background": "#ffd937",
  "color": "#0d0e12",
  "height": 1,
  "steps": 23,
  "lineWidth": 1,
  "accent": "#242233"
});

export function runPattern() {
  startHint(scriptInfo);
}
