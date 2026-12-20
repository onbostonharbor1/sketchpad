// Ideabook · 011. Five-pointed star with open centre.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, mix} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Five-pointed star with open centre", ({corner,ring})=>{
  const v=ring(5);
  v.forEach((a,i)=>corner(mix(a,v[(i+2)%5],.77),a,mix(a,v[(i+3)%5],.77)));
}, {
  "background": "#10194f",
  "color": "#f9fafc",
  "steps": 17
});

export function runPattern() {
  startHint(scriptInfo);
}
