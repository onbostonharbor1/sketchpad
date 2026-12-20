// Ideabook · 009. Hourglass with four diagonal fans.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Hourglass with four diagonal fans", ({corner})=>{
  for(const s of [-1,1]){
    const a=[-1,s],b=[1,s],v=[0,0];
    corner(a,v,b);corner(v,a,b);corner(v,b,a);
  }
}, {
  "background": "#62041c",
  "color": "#fff3f5",
  "steps": 15,
  "lineWidth": 1.8,
  "accent": "#f9d4dc",
  "width": 0.82
});

export function runPattern() {
  startHint(scriptInfo);
}
