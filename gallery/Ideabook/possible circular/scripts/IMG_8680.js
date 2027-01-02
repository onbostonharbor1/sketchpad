// Ideabook · IMG_8680. Two circular panels sharing a central star.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals, tile} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Two circular panels sharing a central star", tile(1,2,petals(4,0,.68,0,true),true), {
  "background": "#0c0c11",
  "color": "#f9fafc"
});

export function runPattern() {
  startHint(scriptInfo);
}
