// Ideabook · 221. Swept chords with an offset opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept chords with an offset opening", swirl(1, 0, 0.62, 0.27), {
  "background": "#f8f9fa",
  "color": "#e8590c",
  "accent": "#111111",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86,
  "turn": 87
});

export function runPattern() {
  startHint(scriptInfo);
}
