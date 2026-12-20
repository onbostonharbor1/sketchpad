// Ideabook · 209. Circular band with a split on the right.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Circular band with a split on the right", swirl(1,.27,.31,.25,.83), {
  "background": "#fcfbf7",
  "color": "#211f22",
  "steps": 86
});

export function runPattern() {
  startHint(scriptInfo);
}
