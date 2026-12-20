// Ideabook · 259. Inverted triangular stitching.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Inverted triangular stitching", ({ring,corners,path})=>{path(ring(160));corners(ring(3,1,.5));}, {
  "background": "#151d13",
  "color": "#9bd562",
  "steps": 65,
  "lineWidth": 1.65
});

export function runPattern() {
  startHint(scriptInfo);
}
