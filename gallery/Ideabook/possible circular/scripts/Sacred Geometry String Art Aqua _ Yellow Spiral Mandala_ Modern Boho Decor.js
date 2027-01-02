// Ideabook · Sacred Geometry String Art Aqua _ Yellow Spiral Mandala_ Modern Boho Decor. Circular lattice.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, swirl} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Circular lattice", swirl(3,.25,.15,.2), {
  "background": "#00505b",
  "color": "#ffdd62",
  "accent": "#cdf8fa",
  "steps": 63
});

export function runPattern() {
  startHint(scriptInfo);
}
