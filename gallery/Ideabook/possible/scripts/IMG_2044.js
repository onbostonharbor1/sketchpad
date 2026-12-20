// Ideabook · IMG_2044. Open stepped pentagonal spiral.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, nests} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Open stepped pentagonal spiral", nests(5,5,.052,.8), {
  "background": "#0c0c11",
  "color": "#f9fafc",
  "accent": "#ca3030",
  "steps": 8
});

export function runPattern() {
  startHint(scriptInfo);
}
