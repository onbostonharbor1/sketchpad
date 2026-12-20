// Ideabook · 74. Four offset oval openings.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, tile, vortex} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Four offset oval openings", tile(2,2,vortex(1,.42,.28,.1),true), {
  "background": "#0c0c11",
  "color": "#f9fafc",
  "steps": 18,
  "size": 380
});

export function runPattern() {
  startHint(scriptInfo);
}
