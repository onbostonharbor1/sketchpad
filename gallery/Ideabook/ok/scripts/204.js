// Ideabook · 204. Swept chords with an offset opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Swept chords with an offset opening", swirl(1, 0.25, 0.58, 0.18), {
  "background": "#ffffff",
  "color": "#ff1111",
  "steps": 52,
  "lineWidth": 1.65,
  "turn": 180
});

export function runPattern() {
  startHint(scriptInfo);
}
