// Ideabook · 291. Layered radial star.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Layered radial star", rosette(12,.45,0,3,true), {
  "background": "#111827",
  "color": "#59c3e6",
  "accent": "#f09642",
  "steps": 16
});

export function runPattern() {
  startHint(scriptInfo);
}
