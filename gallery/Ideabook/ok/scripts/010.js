// Ideabook · 010. Twin openings between curved sides.
// The thread paths are inferred from the picture. Nail spacing and colours are estimates.
import {startHint} from "/gallery/Ideabook/scripts/ideabookRoutines.js";
import {board} from "/gallery/Ideabook/scripts/boardStitches.js";

export const scriptInfo = board("Twin openings between curved sides", ({corner})=>{
  for(const s of [-1,1]){
    const a=[-1,s],b=[1,s];
    corner([0,0],a,b);corner([0,0],b,a);
    corner([s,-1],[0,0],[s,1]);
  }
}, {
  "background": "#62041c",
  "color": "#fff3f5",
  "steps": 15,
  "lineWidth": 1.8,
  "width": 0.82
});

export function runPattern() {
  startHint(scriptInfo);
}
