// Ideabook · IMG_8490. Twelve pointed radial fans.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Twelve pointed radial fans", rosette(12,.09,0,1,false), {
  "background": "#fcfbf7",
  "color": "#211f22",
  "steps": 28
});

export function runPattern() {
  startHint(scriptInfo);
}
