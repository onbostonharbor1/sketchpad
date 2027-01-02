// Ideabook · 215. Swept chords with an offset opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept chords with an offset opening", swirl(1, 0.25, 0.5, 0.25), {
  "background": "#111111",
  "color": "#2f9e44",
  "accent": "#b2f2bb",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86,
  "turn": 0
});

export function runPattern() {
  startHint(scriptInfo);
}
