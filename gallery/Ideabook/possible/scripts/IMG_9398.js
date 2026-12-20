// Ideabook · IMG_9398. Four curved corner panels.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette, tile} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four curved corner panels", tile(2,2,rosette(4,0,0,1,true),true), {
  "background": "#231b19",
  "color": "#f9c571",
  "accent": "#4281cb"
});

export function runPattern() {
  startHint(scriptInfo);
}
