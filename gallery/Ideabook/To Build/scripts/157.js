// Ideabook · 157. Hexagonal flower lattice.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Hexagonal flower lattice", ({ring,path,n})=>{
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    if(Math.abs(i+j)>2)continue;
    const c=[(i+.5*j)*.32,j*.277];
    path(ring(n,.32,0,c));
    path(ring(6,.32,0,c),1);
  }
}, {
  "background": "#231b19",
  "color": "#f9c571",
  "accent": "#fff5c2",
  "width": 0.86,
  "steps": 55,
  "lineWidth": 2
});

export function runPattern() {
  startHint(scriptInfo);
}
