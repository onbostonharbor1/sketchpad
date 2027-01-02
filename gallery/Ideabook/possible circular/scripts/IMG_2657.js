// Ideabook · IMG_2657. Swept chords with an offset opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept chords with an offset opening", swirl(1, 0.06, 0.78, 0.66), {
  "background": "#ffffff",
  "color": "#222222",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86
});

export function runPattern() {
  startHint(scriptInfo);
}
