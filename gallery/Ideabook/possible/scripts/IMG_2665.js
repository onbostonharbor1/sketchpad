// Ideabook · IMG_2665. Four golden triangular panels.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, fans} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four golden triangular panels", fans(4,.82), {
  "background": "#151414",
  "color": "#f2ad49",
  "steps": 40,
  "accent": "#f7dfbc"
});

export function runPattern() {
  startHint(scriptInfo);
}
