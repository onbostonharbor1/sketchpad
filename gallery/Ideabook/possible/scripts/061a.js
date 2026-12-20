// Ideabook · 061a. Concentric stitched cells.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, lace} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Concentric stitched cells", lace(16,3,true), {
  "background": "#ffffff",
  "color": "#ae1e42",
  "steps": 12,
  "lineWidth": 0.85,
  "accent": "#da4057"
});

export function runPattern() {
  startHint(scriptInfo);
}
