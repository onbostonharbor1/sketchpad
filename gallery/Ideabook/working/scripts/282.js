// Ideabook · 282. Three curved edges around an opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, vortex} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Three curved edges around an opening", vortex(3,.51,.065,.04), {
  "background": "#0c0c11",
  "color": "#ecdaf8",
  "steps": 64
});

export function runPattern() {
  startHint(scriptInfo);
}
