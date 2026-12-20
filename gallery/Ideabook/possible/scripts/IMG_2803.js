// Ideabook · IMG_2803. Six paired loops on a rim.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Six paired loops on a rim", petals(12,.22,1.16,.33,true), {
  "background": "#231b19",
  "color": "#f9c571",
  "accent": "#fff5c2"
});

export function runPattern() {
  startHint(scriptInfo);
}
