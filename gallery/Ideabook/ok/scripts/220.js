// Ideabook · 220. Swept chords with an offset opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept chords with an offset opening", swirl(1, 0.06, 0.83, 0.74), {
  "background": "#1a1a1a",
  "color": "#c8a46a",
  "accent": "#f3e3b8",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86,
  "turn": 180
});

export function runPattern() {
  startHint(scriptInfo);
}
