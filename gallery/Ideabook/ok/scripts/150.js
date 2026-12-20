// Ideabook · 150. Overlapping diamond petals.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Overlapping diamond petals", rosette(4,.4,0,2,true), {
  "background": "#e03131",
  "color": "#222222",
  "steps": 30
});

export function runPattern() {
  startHint(scriptInfo);
}
