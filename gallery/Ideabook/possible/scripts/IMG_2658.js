// Ideabook · IMG_2658. Open triangular fan.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Open triangular fan", ({corner})=>{
  corner([-1,.45],[.7,-.8],[1,.8]);
  corner([.7,-.8],[-1,.45],[1,.8],1);
}, {
  "background": "#a4123a",
  "color": "#fff274",
  "accent": "#fc9e28"
});

export function runPattern() {
  startHint(scriptInfo);
}
