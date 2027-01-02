// Ideabook · 274. Ten curved vanes.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Ten curved vanes", petals(10,.09,.93,1.35,false), {
  "background": "#103a27",
  "color": "#bbe68c",
  "accent": "#d5febb",
  "steps": 48
});

export function runPattern() {
  startHint(scriptInfo);
}
