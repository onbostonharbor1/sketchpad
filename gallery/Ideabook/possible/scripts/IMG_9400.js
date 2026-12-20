// Ideabook · IMG_9400. Eight petals in a circular frame.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Eight petals in a circular frame", petals(8,.08,.91,0,true), {
  "background": "#fcfbf7",
  "color": "#211f22",
  "accent": "#593b69",
  "steps": 32
});

export function runPattern() {
  startHint(scriptInfo);
}
