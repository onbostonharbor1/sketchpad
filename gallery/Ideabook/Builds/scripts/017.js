// Ideabook · 017. Four folded bays.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, sails} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four folded bays", sails(4,.29), {
  "background": "#ffffff",
  "color": "#c79a3a",
  "height": 0.8,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
