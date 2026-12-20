// Ideabook · 255c. Many-sided concentric rosette.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, lace} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Many-sided concentric rosette", lace(18,5), {
  "background": "#111111",
  "color": "#2ad7cf",
  "steps": 20,
  "accent": "#ffce49",
  "lineWidth": 1.45
});

export function runPattern() {
  startHint(scriptInfo);
}
