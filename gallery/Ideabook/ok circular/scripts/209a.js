// Ideabook · 209a. Swept chords with an offset opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept chords with an offset opening", swirl(1, 0.05, 0.88, 0.75), {
  "background": "#e9e9ee",
  "color": "#8a8aa0",
  "accent": "#5f3dc4",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86,
  "turn": 180
});

export function runPattern() {
  startHint(scriptInfo);
}
