// Ideabook · 85. Four mirrored lobes.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four mirrored lobes", petals(4,.05,1.2,0,false), {
  "background": "#5f1113",
  "color": "#ed7621"
});

export function runPattern() {
  startHint(scriptInfo);
}
