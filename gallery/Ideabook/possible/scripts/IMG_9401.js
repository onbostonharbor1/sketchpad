// Ideabook · IMG_9401. Ten curved vanes.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Ten curved vanes", petals(10,.09,.93,1.35,false), {
  "background": "#282217",
  "color": "#fff185",
  "accent": "#ffd147",
  "steps": 48
});

export function runPattern() {
  startHint(scriptInfo);
}
