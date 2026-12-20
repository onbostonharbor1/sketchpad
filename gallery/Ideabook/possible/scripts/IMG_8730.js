// Ideabook · IMG_8730. Six coloured circular sectors.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Six coloured circular sectors", petals(6,0,.68,.35,true), {
  "background": "#312924",
  "color": "#fc3333",
  "accent": "#16c380"
});

export function runPattern() {
  startHint(scriptInfo);
}
