// Ideabook · 177. Two rectangular panels of opposing fans.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, tile} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Two rectangular panels of opposing fans", tile(2,1,({ring,corner,corners})=>{
  corners(ring(4,Math.SQRT2,.125),0,.5);
  const tips=ring(4);
  tips.forEach((a,i)=>corner(a,[0,0],tips[(i+1)%4],1));
}), {
  "background": "#fffbe6",
  "color": "#222222",
  "steps": 20
});

export function runPattern() {
  startHint(scriptInfo);
}
