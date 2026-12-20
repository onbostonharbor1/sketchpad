// Ideabook · IMG_2358. Sixteen wheels around a rosette.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board, polar} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Sixteen wheels around a rosette", ({ring,corner,path,n,line})=>{
  for(const [i,c] of ring(16,.82).entries()){
    const v=ring(12,.16,0,c);
    v.forEach((a,j)=>corner(a,c,v[(j+3)%12],1));
    path(v);line(c,polar(i/16+.14,.34));
  }
  for(let i=0;i<n;i++)line(polar(i/n,.34),polar(i/n+.38,.34),i/n);
}, {
  "background": "#221514",
  "color": "#ffc24a",
  "accent": "#f41518",
  "steps": 12,
  "lineWidth": 2.5
});

export function runPattern() {
  startHint(scriptInfo);
}
