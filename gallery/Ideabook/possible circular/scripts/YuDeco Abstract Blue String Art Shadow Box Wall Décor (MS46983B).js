// Ideabook · YuDeco Abstract Blue String Art Shadow Box Wall Décor (MS46983B). Six loops on a shared circle.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, petals} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Six loops on a shared circle", petals(6,.03,1.4,.42,true), {
  "background": "#fcfbf7",
  "color": "#182d57",
  "accent": "#6b7692",
  "steps": 45
});

export function runPattern() {
  startHint(scriptInfo);
}
