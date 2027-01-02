// Ideabook · IMG_2359. 2 interlocking sweeps.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("2 interlocking sweeps", swirl(2, 0.06, 0.42, 0.45), {
  "background": "#111111",
  "color": "#222222",
  "accent": "#3bc9db",
  "steps": 52,
  "lineWidth": 1.65
});

export function runPattern() {
  startHint(scriptInfo);
}
