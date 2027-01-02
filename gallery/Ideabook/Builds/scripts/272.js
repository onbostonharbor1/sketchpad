// Ideabook · 272. Three triangular pursuits.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, chase} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Three triangular pursuits", chase(3,.022,0), {
  "background": "#fcfbf7",
  "color": "#211f22",
  "steps": 110,
  "lineWidth": 1.6
});

export function runPattern() {
  startHint(scriptInfo);
}
