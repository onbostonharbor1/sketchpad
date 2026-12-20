// Ideabook · 025. Twin radial panels.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals, tile} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Twin radial panels", tile(1,2,petals(6,.08,.7,0,true)), {
  "background": "#0c0c11",
  "color": "#f9fafc",
  "height": 0.55,
  "size": 380
});

export function runPattern() {
  startHint(scriptInfo);
}
