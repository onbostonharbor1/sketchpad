// Ideabook · IMG_8674. Four pairs of inward petals.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four pairs of inward petals", petals(8,.08,.72,0,false), {
  "background": "#151515",
  "color": "#f0a030",
  "steps": 44
});

export function runPattern() {
  startHint(scriptInfo);
}
