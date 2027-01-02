// Ideabook · 270. Green fan and outer rays.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Green fan and outer rays", ({ring,corner})=>{
  const v=ring(3,1.14);
  v.forEach((a,i)=>corner(a,[0,0],v[(i+1)%3]));
}, {
  "background": "#f8f8ef",
  "color": "#18471b",
  "steps": 72
});

export function runPattern() {
  startHint(scriptInfo);
}
