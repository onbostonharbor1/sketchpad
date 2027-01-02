// Ideabook · 260. Interlocking gold and blue fans.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Interlocking gold and blue fans", strip(1,"hourglass"), {
  "background": "#141016",
  "color": "#eead31",
  "accent": "#208bca",
  "turn": 27,
  "width": 0.65,
  "height": 0.76
});

export function runPattern() {
  startHint(scriptInfo);
}
