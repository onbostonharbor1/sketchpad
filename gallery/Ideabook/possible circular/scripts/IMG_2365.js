// Ideabook · IMG_2365. Three nested elliptical bands.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, nests} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Three nested elliptical bands", nests(24,4,.14,.74), {
  "background": "#093452",
  "color": "#4cbed9",
  "accent": "#bac8ee",
  "steps": 24,
  "width": 0.8
});

export function runPattern() {
  startHint(scriptInfo);
}
