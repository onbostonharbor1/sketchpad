// Ideabook · 020. Low linked peaks.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, sails} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Low linked peaks", sails(4,.18), {
  "background": "#ffffff",
  "color": "#5466b0",
  "height": 0.35,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
