// Ideabook · IMG_2442. Four counter-rotating pursuits.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, tile, chase} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four counter-rotating pursuits", tile(2,2,chase(4,.037,.125),true), {
  "background": "#fcfbf7",
  "color": "#211f22",
  "steps": 76,
  "size": 380
});

export function runPattern() {
  startHint(scriptInfo);
}
