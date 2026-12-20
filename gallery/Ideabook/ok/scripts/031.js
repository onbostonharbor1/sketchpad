// Ideabook · 031. Two-tone diagonal hourglass.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Two-tone diagonal hourglass", strip(1,"hourglass"), {
  "background": "#492538",
  "color": "#faeb67",
  "turn": 0,
  "width": 0.8,
  "height": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
