// Ideabook · IMG_2360. Stacked lozenges.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, strip} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Stacked lozenges", strip(2,"open",4), {
  "background": "#3b2414",
  "color": "#c08a4a",
  "height": 1,
  "steps": 23,
  "lineWidth": 1.6
});

export function runPattern() {
  startHint(scriptInfo);
}
