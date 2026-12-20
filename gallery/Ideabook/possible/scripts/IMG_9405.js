// Ideabook · IMG_9405. Diagonal eye in a square.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette, tile} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Diagonal eye in a square", tile(1,2,rosette(4,.15,.5,1,true),true), {
  "background": "#0c0c11",
  "color": "#f9fafc",
  "turn": 45
});

export function runPattern() {
  startHint(scriptInfo);
}
