// Ideabook · 299. Opposing fans around a diamond.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Opposing fans around a diamond", ({ring,corner,corners})=>{
  corners(ring(4,Math.SQRT2,.125),0,.5);
  const tips=ring(4);
  tips.forEach((a,i)=>corner(a,[0,0],tips[(i+1)%4],1));
}, {
  "background": "#111111",
  "color": "#c08a5a",
  "steps": 40
});

export function runPattern() {
  startHint(scriptInfo);
}
