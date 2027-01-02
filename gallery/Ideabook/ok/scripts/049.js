// Ideabook · 049. Sixteen narrow radial openings.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, fans} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Sixteen narrow radial openings", fans(16,.78), {
  "background": "#0c0c11",
  "color": "#f9fafc",
  "steps": 24,
  "size": 370
});

export function runPattern() {
  startHint(scriptInfo);
}
