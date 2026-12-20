// Ideabook · IMG_2468. Nested square weave.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, nests} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Nested square weave", nests(4,8,.012,.88), {
  "background": "#a5d8ff",
  "color": "#3463b4",
  "accent": "#c5435e",
  "turn": 45,
  "width": 0.7,
  "height": 0.7,
  "steps": 8
});

export function runPattern() {
  startHint(scriptInfo);
}
