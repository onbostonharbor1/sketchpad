// Ideabook · 203. Swept chords with an offset opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept chords with an offset opening", swirl(1, 0, 0.92, 0.25), {
  "background": "#3a3a3a",
  "color": "#e6d3a3",
  "steps": 52,
  "lineWidth": 1.65,
  "width": 0.86,
  "turn": 180
});

export function runPattern() {
  startHint(scriptInfo);
}
