// Ideabook · 045. Spectrum of concentric polygons.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, nests} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Spectrum of concentric polygons", nests(12,8,.04,.84), {
  "background": "#777578",
  "color": "#663cdc",
  "accent": "#ff7731",
  "steps": 7,
  "lineWidth": 1.8
});

export function runPattern() {
  startHint(scriptInfo);
}
