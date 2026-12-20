// Ideabook · IMG_9393. 2-bay open stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("2-bay open stitching", strip(2, "open", 3), {
  "background": "#111111",
  "color": "#faaf58",
  "height": 1,
  "steps": 12,
  "lineWidth": 1,
  "accent": "#f4db95"
});

export function runPattern() {
  startHint(scriptInfo);
}
