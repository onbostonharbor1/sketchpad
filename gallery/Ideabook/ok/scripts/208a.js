// Ideabook · 208a. Mirrored curved openings.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, tile, orbit} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Mirrored curved openings", tile(1,2,orbit(1,.32,.2,.11),true), {
  "background": "#3b2620",
  "color": "#ff5a36",
  "steps": 26
});

export function runPattern() {
  startHint(scriptInfo);
}
