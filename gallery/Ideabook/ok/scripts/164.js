// Ideabook · 164. Six looped petals.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Six looped petals", petals(6,.05,1.15,.1,false), {
  "background": "#fffafa",
  "color": "#bc4792",
  "accent": "#9e66b5"
});

export function runPattern() {
  startHint(scriptInfo);
}
