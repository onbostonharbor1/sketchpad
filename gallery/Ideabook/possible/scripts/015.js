// Ideabook · 015. Tilted polygons.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, nests} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Tilted polygons", nests(8,1,.125,.94), {
  "background": "#ccf5f5",
  "color": "#1d3b3b",
  "steps": 12,
  "lineWidth": 1.8
});

export function runPattern() {
  startHint(scriptInfo);
}
