// Ideabook · 160. Triangle on a curved base.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Triangle on a curved base", rosette(3,.06,0,1,true), {
  "background": "#e9ecef",
  "color": "#222222",
  "steps": 40
});

export function runPattern() {
  startHint(scriptInfo);
}
