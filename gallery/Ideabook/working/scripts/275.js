// Ideabook · 275. Swept overlapping blades.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept overlapping blades", petals(16,.08,1.62,2.95,false), {
  "background": "#20192b",
  "color": "#899ee6",
  "accent": "#eed991",
  "steps": 48,
  "lineWidth": 1.8
});

export function runPattern() {
  startHint(scriptInfo);
}
