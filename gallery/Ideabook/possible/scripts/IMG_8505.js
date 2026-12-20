// Ideabook · IMG_8505. Sixteen overlapping curved blades.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Sixteen overlapping curved blades", petals(16,.18,.87,2.2,false), {
  "background": "#fcfbf7",
  "color": "#211f22",
  "steps": 17
});

export function runPattern() {
  startHint(scriptInfo);
}
