// Ideabook · 173. Curved nested squares.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, mix} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Curved nested squares", ({ring,corners,path})=>{
  for(let j=0;j<7;j++){
    const v=ring(4,Math.SQRT2*.76**j,.125+.063*j);
    path(v,j/7);
    for(let i=0;i<4;i++){
      const a=v[i],b=v[(i+1)%4],c=v[(i+2)%4];
      const points=[a,mix(a,b,.73),mix(b,c,.73)];
      corners(points,j/7,.58);
    }
  }
}, {
  "background": "#0b2b16",
  "color": "#2d8d76",
  "accent": "#a5d765",
  "steps": 13,
  "lineWidth": 1.3,
  "size": 385
});

export function runPattern() {
  startHint(scriptInfo);
}
