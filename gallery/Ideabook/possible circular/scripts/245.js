// Ideabook · 245. Mirrored curved openings.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, tile, orbit} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Mirrored curved openings", tile(1,2,orbit(1,.32,.2,.11),true), {
  "background": "#fffdf8",
  "color": "#8a6d3b",
  "steps": 26
});

export function runPattern() {
  startHint(scriptInfo);
}
