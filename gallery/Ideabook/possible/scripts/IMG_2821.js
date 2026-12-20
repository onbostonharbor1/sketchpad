// Ideabook · IMG_2821. Interlocking elliptical bands.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, tile, orbit} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Interlocking elliptical bands", tile(1,3,orbit(2,.4,.13,.14),true), {
  "background": "#231b19",
  "color": "#f9c571",
  "accent": "#fff5c2",
  "height": 0.48,
  "steps": 23
});

export function runPattern() {
  startHint(scriptInfo);
}
