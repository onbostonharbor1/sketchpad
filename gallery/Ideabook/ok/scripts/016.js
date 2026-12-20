// Ideabook · 016. Two joined triangular frames.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Two joined triangular frames", ({corners})=>{
  for(const s of [-1,1])corners([[0,-1],[s,0],[0,1]],0,.65);
}, {
  "background": "#0c0c11",
  "color": "#f9fafc",
  "steps": 18
});

export function runPattern() {
  startHint(scriptInfo);
}
