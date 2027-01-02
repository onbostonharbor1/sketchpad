// Ideabook · 224. Swept chords with an offset opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept chords with an offset opening", swirl(1, 0.07, 0.84, 0.38), {
  "background": "#e8e2c8",
  "color": "#5a5a3a",
  "accent": "#c2b280",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86
});

export function runPattern() {
  startHint(scriptInfo);
}
