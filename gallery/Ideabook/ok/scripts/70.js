// Ideabook · 70. Eight alternating blades.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Eight alternating blades", petals(8,.04,.65,1.24,false), {
  "background": "#0c0c11",
  "color": "#ff183c",
  "steps": 45
});

export function runPattern() {
  startHint(scriptInfo);
}
