// Ideabook · 78. Spokes around a circular opening.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, orbit} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Spokes around a circular opening", orbit(12,.34,.045,0), {
  "background": "#231b19",
  "color": "#f9c571",
  "accent": "#fff5c2",
  "steps": 38
});

export function runPattern() {
  startHint(scriptInfo);
}
