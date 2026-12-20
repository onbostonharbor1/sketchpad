// Ideabook · 75. Four turned teardrops.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl, tile} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four turned teardrops", tile(2,2,swirl(1,0,.62,.25),true), {
  "background": "#0c0c11",
  "color": "#f9fafc",
  "steps": 18,
  "size": 380
});

export function runPattern() {
  startHint(scriptInfo);
}
