// Ideabook · 277. 3 interlocking sweeps.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("3 interlocking sweeps", swirl(3, 0.19, 0.24, 0.42), {
  "background": "#0b1a33",
  "color": "#0d7dc3",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86,
  "accent": "#dd4799"
});

export function runPattern() {
  startHint(scriptInfo);
}
