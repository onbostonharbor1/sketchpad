// Ideabook · 290. Two star rings with an open centre.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Two star rings with an open centre", rosette(16,.54,.25,1,true), {
  "background": "#151515",
  "color": "#d47740",
  "steps": 20,
  "accent": "#f8ddd0",
  "lineWidth": 1.45
});

export function runPattern() {
  startHint(scriptInfo);
}
