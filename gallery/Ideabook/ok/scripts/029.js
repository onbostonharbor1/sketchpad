// Ideabook · 029. Five curved points crossed inside a star.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Five curved points crossed inside a star", rosette(5,.24,0,1,true), {
  "background": "#0c0c11",
  "color": "#f9fafc"
});

export function runPattern() {
  startHint(scriptInfo);
}
