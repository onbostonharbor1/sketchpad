// Ideabook · 003. Hexagon with six coloured fans.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Hexagon with six coloured fans", ({ring,corner})=>{
  const v=ring(6,1,1/12);
  v.forEach((a,i)=>{
    const b=v[(i+1)%6];
    corner(a,[0,0],b,i%2);
    corner([0,0],a,b,i%2);corner(a,b,[0,0],i%2);
  });
}, {
  "background": "#ffffff",
  "color": "#d73b89",
  "accent": "#11acca",
  "steps": 18
});

export function runPattern() {
  startHint(scriptInfo);
}
