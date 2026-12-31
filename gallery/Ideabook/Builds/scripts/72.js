// Ideabook · 72. Four pairs of inward petals.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four pairs of inward petals", petals(8,.08,.72,0,false), {
  "background": "#2b3a8c",
  "color": "#c7cdea",
  "steps": 44,
  "accent": "#ffffff"
});

export function runPattern() {
  startHint(scriptInfo);
}
