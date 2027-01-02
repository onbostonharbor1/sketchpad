// Ideabook · IMG_8681. Three overlapping diamonds.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Three overlapping diamonds", rosette(4,.22,.1,3,true), {
  "background": "#0c0c11",
  "color": "#f9fafc"
});

export function runPattern() {
  startHint(scriptInfo);
}
