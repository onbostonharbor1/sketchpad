// Ideabook · 83. Side fans forming a central eye.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Side fans forming a central eye", ({corner})=>{for(const s of [-1,1]){corner([-1,s],[0,0],[1,s]);corner([s,-1],[0,0],[s,1]);}}, {
  "background": "#fcfbf7",
  "color": "#211f22"
});

export function runPattern() {
  startHint(scriptInfo);
}
