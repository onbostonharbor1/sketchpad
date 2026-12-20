// Ideabook · 64. Curved star and smaller central star.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, rosette} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Curved star and smaller central star", rosette(6,.36,0,2,true), {
  "background": "#ffffff",
  "color": "#145822",
  "steps": 24,
  "accent": "#275b28"
});

export function runPattern() {
  startHint(scriptInfo);
}
