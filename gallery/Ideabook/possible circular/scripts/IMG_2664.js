// Ideabook · IMG_2664. Swept chords with an offset opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept chords with an offset opening", swirl(1, 0.03, 0.87, 0.77), {
  "background": "#151515",
  "color": "#f8da91",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86,
  "accent": "#ab7436",
  "turn": 180
});

export function runPattern() {
  startHint(scriptInfo);
}
