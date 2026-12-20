// Ideabook · IMG_2461. Three crossed bays.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, sails} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Three crossed bays", sails(3,.94), {
  "background": "#ffffff",
  "color": "#0099ba",
  "accent": "#d53370",
  "height": 1,
  "steps": 23,
  "lineWidth": 1
});

export function runPattern() {
  startHint(scriptInfo);
}
