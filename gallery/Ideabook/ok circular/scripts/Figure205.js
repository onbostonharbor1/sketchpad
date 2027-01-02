// Ideabook · Figure205. Offset ring.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, vortex} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Offset ring", vortex(1,.51,.13,.32), {
  "background": "#ffffff",
  "color": "#3d4a5c",
  "steps": 52,
  "lineWidth": 1.65,
  "turn": 45
});

export function runPattern() {
  startHint(scriptInfo);
}
