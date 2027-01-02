// Ideabook · 312. Golden wings on three spokes.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, fans} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Golden wings on three spokes", fans(3,.83), {
  "background": "#122f39",
  "color": "#f9c571",
  "accent": "#fff5c2",
  "steps": 66,
  "lineWidth": 1.5
});

export function runPattern() {
  startHint(scriptInfo);
}
