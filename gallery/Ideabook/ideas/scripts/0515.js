// Ideabook · 0515. Yin-yang with shaded semicircles.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, yinYang} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Yin-yang with shaded semicircles", yinYang, {
  "background": "#fcfbf7",
  "color": "#151516",
  "accent": "#e4e4e4",
  "steps": 92,
  "lineWidth": 1.8
});

export function runPattern() {
  startHint(scriptInfo);
}
