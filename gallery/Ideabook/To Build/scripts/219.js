// Ideabook · 219. 2 interlocking sweeps.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("2 interlocking sweeps", swirl(2, 0.21, 0.17, 0.7), {
  "background": "#1a1a1a",
  "color": "#e09946",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86,
  "accent": "#fff0a1"
});

export function runPattern() {
  startHint(scriptInfo);
}
